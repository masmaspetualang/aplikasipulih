import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, RefreshCw, Trash2, X, Pencil } from 'lucide-react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { createManagedUser } from '@/lib/adminUsers';
import type { ProfileRow, UserRole } from '@/types/database';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useFocusEffect } from 'expo-router';
import { useLanguage } from '@/context/LanguageContext';
import { useResponsive } from '@/hooks/useResponsive';
import { showAlert } from '@/utils/alert';
import { PageLoading } from '@/components/PageLoading';

type ManagedRole = Extract<UserRole, 'patient' | 'admin'>;

export default function SuperAdminUsersScreen() {
  const insets = useSafeAreaInsets();
  const { wide } = useResponsive();
  const { t } = useLanguage();
  const [users, setUsers] = useState<ProfileRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<ProfileRow | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<ManagedRole>('patient');
  const [pendingDelete, setPendingDelete] = useState<ProfileRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmSave, setConfirmSave] = useState(false);

  const loadUsers = useCallback(async () => {
    const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (error) {
      showAlert(t.admin.loadFailed, error.message);
      setLoading(false);
      return;
    }
    setUsers((data as ProfileRow[] | null) ?? []);
    setLoading(false);
  }, [t.admin.loadFailed]);

  useFocusEffect(useCallback(() => { void loadUsers(); }, [loadUsers]));
  React.useEffect(() => {
    const channel = supabase.channel('superadmin-user-list')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => { void loadUsers(); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [loadUsers]);

  const openCreate = () => {
    setEditing(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setRole('patient');
    setModalVisible(true);
  };

  const openEdit = (item: ProfileRow) => {
    setEditing(item);
    setFullName(item.full_name);
    setEmail(item.email);
    setPhone(item.phone ?? '');
    setPassword('');
    setRole(item.role === 'admin' ? 'admin' : 'patient');
    setModalVisible(true);
  };

  const saveUser = async () => {
    if (!fullName.trim() || !email.trim() || (!editing && password.length < 8)) {
      showAlert(t.admin.dataIncomplete, editing ? `${t.admin.fullName} dan ${t.admin.email} wajib diisi.` : `${t.admin.fullName}, ${t.admin.email}, dan ${t.admin.password.toLowerCase()} wajib diisi.`);
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        const { error } = await supabase.from('profiles').update({
          full_name: fullName.trim(),
          phone: phone.trim() || null,
          role,
          updated_at: new Date().toISOString(),
        }).eq('id', editing.id);
        if (error) throw error;
        showAlert(t.admin.saveSuccess, t.admin.usersSubtitle);
      } else {
        const result = await createManagedUser({
          email,
          password,
          fullName,
          phone,
          role,
        });
        showAlert(
          t.admin.saveSuccess,
          result.confirmationRequired ? t.admin.accountNeedsConfirmation : t.admin.accountReady
        );
      }
      setModalVisible(false);
      await loadUsers();
    } catch (error) {
      showAlert(t.admin.saveFailed, error instanceof Error ? error.message : t.admin.saveFailed);
    } finally {
      setSaving(false);
    }
  };
  const requestSaveUser = () => {
    if (!fullName.trim() || !email.trim() || (!editing && password.length < 8)) {
      showAlert(t.admin.dataIncomplete, editing ? `${t.admin.fullName} dan ${t.admin.email} wajib diisi.` : `${t.admin.fullName}, ${t.admin.email}, dan ${t.admin.password.toLowerCase()} wajib diisi.`); return;
    }
    setConfirmSave(true);
  };

  const deleteUser = (item: ProfileRow) => {
    if (item.role === 'superadmin') {
      showAlert(t.admin.deleteFailed, t.admin.superadminProtected);
      return;
    }
    setPendingDelete(item);
  };
  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    const { error } = await supabase.rpc('admin_delete_user', { target_user_id: pendingDelete.id });
    setDeleting(false);
    if (error) { showAlert(t.admin.deleteFailed, error.message); return; }
    setPendingDelete(null); showAlert(t.admin.deleteSuccess, pendingDelete.full_name); await loadUsers();
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>{t.admin.users}</Text>
          <Text style={styles.subtitle}>{t.admin.usersSubtitle}</Text>
        </View>
        <TouchableOpacity onPress={() => void loadUsers()} style={styles.iconButton} accessibilityLabel={t.admin.refresh}><RefreshCw size={18} color={Palette.primary} /></TouchableOpacity>
        <TouchableOpacity onPress={openCreate} style={styles.addButton} accessibilityLabel={t.admin.add}><Plus size={19} color="#FFFFFF" /></TouchableOpacity>
      </View>

      {loading ? <PageLoading label="Memuat pengguna..." /> : (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>{t.admin.noUsers}</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <TouchableOpacity style={styles.userMain} onPress={() => openEdit(item)}>
                <Text style={styles.name}>{item.full_name || t.admin.users}</Text>
                <Text style={styles.emailText}>{item.email}</Text>
                <Text style={styles.meta}>{item.phone || t.admin.noPhone} · {item.role === 'patient' ? t.admin.patient : t.admin.staff}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => openEdit(item)} style={styles.deleteButton} accessibilityLabel={`Ubah ${item.full_name}`}><Pencil size={17} color={Palette.primary} /></TouchableOpacity>
              {item.role !== 'superadmin' && (
                <TouchableOpacity onPress={() => deleteUser(item)} style={styles.deleteButton} accessibilityLabel={`Hapus ${item.full_name}`}>
                  <Trash2 size={18} color={Palette.danger} />
                </TouchableOpacity>
              )}
            </View>
          )}
        />
      )}

      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <Pressable style={[styles.modalBackdrop, { paddingTop: insets.top + Spacing.sm, paddingBottom: insets.bottom + Spacing.sm }]} onPress={() => setModalVisible(false)}><Pressable style={styles.modal} onPress={(event) => event.stopPropagation()}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{editing ? `${t.admin.edit} ${t.admin.users.toLowerCase()}` : `${t.admin.add} ${t.admin.users.toLowerCase()}`}</Text>
            <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)} accessibilityLabel={t.admin.close}><X size={20} color={Palette.textMuted} /></TouchableOpacity>
          </View>
          <ScrollView style={styles.formScroll} contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
            <View style={[styles.fieldRow, wide && styles.fieldRowWide]}><Field inRow={wide} label={t.admin.fullName} value={fullName} onChangeText={setFullName} /><Field inRow={wide} label={t.admin.email} value={email} onChangeText={setEmail} editable={!editing} keyboardType="email-address" autoCapitalize="none" /></View>
            {!editing && <View style={[styles.fieldRow, wide && styles.fieldRowWide]}><Field inRow={wide} label={t.admin.password} value={password} onChangeText={setPassword} secureTextEntry /></View>}
            <View style={[styles.fieldRow, wide && styles.fieldRowWide]}><Field inRow={wide} label={t.admin.phone} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <View style={[styles.roleField, wide && styles.fieldInRow]}><Text style={styles.label}>{t.admin.role}</Text>
            <View style={styles.rolePicker}>
              <RoleButton title={t.admin.patient} active={role === 'patient'} onPress={() => setRole('patient')} />
              <RoleButton title={t.admin.staff} active={role === 'admin'} onPress={() => setRole('admin')} />
            </View>
            </View></View>
          </ScrollView>
          <View style={styles.modalFooter}><TouchableOpacity disabled={saving} onPress={requestSaveUser} style={[styles.saveButton, saving && styles.disabled]}><Text style={styles.saveText}>{saving ? t.admin.saving : t.admin.save}</Text></TouchableOpacity></View>
        </Pressable></Pressable>
      </Modal>
      <ConfirmDialog visible={Boolean(pendingDelete)} title={t.admin.confirmDeleteTitle} message={`${pendingDelete?.full_name ?? ''}. ${t.admin.deleteConfirm}`} busy={deleting} onCancel={() => setPendingDelete(null)} onConfirm={() => void confirmDelete()} />
      <ConfirmDialog visible={confirmSave} title={t.admin.confirmSaveUser} message={t.admin.saveUserConfirm} confirmLabel={t.admin.save} intent="primary" busy={saving} onCancel={() => setConfirmSave(false)} onConfirm={() => { setConfirmSave(false); void saveUser(); }} />
    </View>
  );
}

function Field(props: { inRow?: boolean; label: string; value: string; onChangeText: (value: string) => void; editable?: boolean; keyboardType?: 'default' | 'email-address' | 'phone-pad'; autoCapitalize?: 'none' | 'sentences'; secureTextEntry?: boolean }) {
  return <View style={[styles.field, props.inRow && styles.fieldInRow]}><Text style={styles.label}>{props.label}</Text><TextInput {...props} style={[styles.input, props.editable === false && styles.readOnly]} autoCapitalize={props.autoCapitalize ?? 'sentences'} /></View>;
}

function RoleButton({ title, active, onPress }: { title: string; active: boolean; onPress: () => void }) {
  return <TouchableOpacity onPress={onPress} style={[styles.roleChoice, active && styles.roleChoiceActive]}><Text style={[styles.roleChoiceText, active && styles.roleChoiceTextActive]}>{title}</Text></TouchableOpacity>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Palette.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingBottom: Spacing.md, gap: Spacing.sm },
  headerText: { flex: 1 },
  title: { ...Typography.headingL, color: Palette.textPrimary },
  subtitle: { ...Typography.bodyS, color: Palette.textSecondary, marginTop: 2 },
  iconButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.surface, borderRadius: Radius.md },
  addButton: { width: 42, height: 42, backgroundColor: Palette.primary, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  loader: { marginTop: Spacing.xl },
  list: { padding: Spacing.base, paddingTop: 0, gap: Spacing.sm },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: Palette.surface, padding: Spacing.md, borderRadius: Radius.md, borderWidth: 1, borderColor: Palette.border },
  userMain: { flex: 1, paddingRight: Spacing.sm },
  name: { ...Typography.bodyM, color: Palette.textPrimary, fontWeight: '700' },
  emailText: { ...Typography.bodyS, color: Palette.textSecondary, marginTop: 2 },
  meta: { ...Typography.caption, color: Palette.textMuted, marginTop: 4, textTransform: 'capitalize' },
  deleteButton: { padding: Spacing.sm },
  empty: { ...Typography.bodyS, color: Palette.textSecondary, textAlign: 'center', marginTop: Spacing.xl },
  modalBackdrop: { flex: 1, backgroundColor: '#0008', alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.base },
  modal: { width: '100%', maxWidth: 860, maxHeight: '92%', backgroundColor: Palette.background, borderRadius: Radius.lg, overflow: 'hidden' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.base, paddingBottom: Spacing.md, borderBottomWidth: 1, borderColor: Palette.border },
  modalTitle: { ...Typography.headingM, color: Palette.textPrimary },
  link: { ...Typography.bodyM, color: Palette.primary },
  closeButton: { width: 36, height: 36, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.background },
  formScroll: { flexShrink: 1 },
  form: { padding: Spacing.base },
  fieldRow: { flexDirection: 'column', gap: Spacing.md }, fieldRowWide: { flexDirection: 'row' }, roleField: { marginTop: Spacing.md },
  field: { marginTop: Spacing.md },
  fieldInRow: { flex: 1, minWidth: 0 },
  label: { ...Typography.caption, color: Palette.textSecondary, marginBottom: Spacing.xs },
  input: { minHeight: 44, borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.md, paddingHorizontal: Spacing.md, backgroundColor: Palette.surface, color: Palette.textPrimary },
  readOnly: { opacity: 0.6 },
  rolePicker: { flexDirection: 'row', gap: Spacing.sm },
  modalFooter: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, borderTopWidth: 1, borderColor: Palette.border, backgroundColor: Palette.background },
  roleChoice: { flex: 1, padding: Spacing.md, alignItems: 'center', borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.md, backgroundColor: Palette.surface },
  roleChoiceActive: { borderColor: Palette.primary, backgroundColor: Palette.primaryLight },
  roleChoiceText: { ...Typography.bodyM, color: Palette.textSecondary },
  roleChoiceTextActive: { color: Palette.primary, fontWeight: '700' },
  saveButton: { alignItems: 'center', padding: Spacing.md, borderRadius: Radius.md, backgroundColor: Palette.primary },
  saveText: { ...Typography.button, color: '#FFFFFF' },
  disabled: { opacity: 0.55 },
});
