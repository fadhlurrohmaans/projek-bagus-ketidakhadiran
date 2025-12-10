import React, { useState, useEffect, useMemo } from 'react';
import { 
  LogOut, Plus, Users, GraduationCap, Calendar, Clock, Search, Trash2,
  Filter, AlertCircle 
} from 'lucide-react';
import { db } from '../../services/db';
import { User, DismissalRecord, UserRole, SchoolClass } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';

interface DashboardViewProps {
  currentUser: User;
  onLogout: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ currentUser, onLogout }) => {
  const isAdmin = currentUser.role === UserRole.ADMIN;
  
  // Data State
  const [records, setRecords] = useState<DismissalRecord[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Filter State
  const [filterMonth, setFilterMonth] = useState('');
  const [filterClass, setFilterClass] = useState('');

  // Modal State
  const [isInputModalOpen, setIsInputModalOpen] = useState(false);
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);

  // Form States (for modals)
  const [inputForm, setInputForm] = useState({ 
    studentName: '', className: '', reason: '' 
  });
  const [classFormName, setClassFormName] = useState('');
  const [userForm, setUserForm] = useState({ username: '', password: '' });
  const [loadingAction, setLoadingAction] = useState(false);

  // Load Data
  useEffect(() => {
    setRecords(db.getRecords());
    setClasses(db.getClasses());
    if (isAdmin) setUsers(db.getUsers());
  }, [refreshTrigger, isAdmin]);

  const refreshData = () => setRefreshTrigger(prev => prev + 1);

  // Handlers
  const handleInputSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingAction(true);
    try {
      const now = new Date();
      await db.saveRecord({
        id: Date.now().toString(),
        studentName: inputForm.studentName,
        className: inputForm.className,
        reason: inputForm.reason,
        date: now.toISOString().split('T')[0],
        time: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':'),
        officerName: currentUser.username,
        timestamp: now.getTime()
      });
      setInputForm({ studentName: '', className: '', reason: '' });
      setIsInputModalOpen(false);
      refreshData();
    } catch (error) {
      alert('Gagal menyimpan data');
    } finally {
      setLoadingAction(false);
    }
  };

  const handleDeleteRecord = async (id: string) => {
    if (confirm('Yakin hapus data ini?')) {
      await db.deleteRecord(id);
      refreshData();
    }
  };

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classFormName.trim()) return;
    setLoadingAction(true);
    try {
      await db.saveClass({ id: Date.now().toString(), name: classFormName.toUpperCase() });
      setClassFormName('');
      refreshData();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoadingAction(false);
    }
  };

  const handleDeleteClass = async (id: string) => {
    if (confirm('Hapus kelas ini?')) {
      await db.deleteClass(id);
      refreshData();
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (userForm.password.length < 6) {
      alert('Password min 6 karakter');
      return;
    }
    setLoadingAction(true);
    try {
      await db.saveUser({
        id: Date.now().toString(),
        username: userForm.username,
        password: userForm.password,
        role: UserRole.PETUGAS,
        createdAt: Date.now()
      });
      setUserForm({ username: '', password: '' });
      refreshData();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoadingAction(false);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (confirm('Hapus petugas ini?')) {
      await db.deleteUser(id);
      refreshData();
    }
  };

  // Filter Logic
  const filteredRecords = useMemo(() => {
    let res = [...records].sort((a, b) => b.timestamp - a.timestamp);
    if (filterMonth) res = res.filter(r => r.date.startsWith(filterMonth));
    if (filterClass) res = res.filter(r => r.className === filterClass);
    return res;
  }, [records, filterMonth, filterClass]);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-lg">
               <GraduationCap size={20} />
            </div>
            <div>
              <h1 className="font-bold text-slate-800 leading-tight hidden sm:block">Catatan Pulang Cepat</h1>
              <h1 className="font-bold text-slate-800 leading-tight sm:hidden">CPC</h1>
              <p className="text-xs text-slate-500">SMPN 52 Jakarta</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-slate-900">{currentUser.username}</p>
              <p className="text-xs text-slate-500 capitalize">{currentUser.role}</p>
            </div>
            <Button variant="secondary" onClick={onLogout} className="!p-2.5" title="Logout">
              <LogOut size={18} />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        
        {/* Actions Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
           <Button 
            onClick={() => setIsInputModalOpen(true)}
            className="w-full h-full min-h-[50px] text-lg shadow-blue-200" 
            icon={<Plus size={20}/>}
          >
            Input Kepulangan
          </Button>
          
          {isAdmin && (
            <>
              <Button 
                variant="secondary" 
                onClick={() => setIsClassModalOpen(true)}
                icon={<GraduationCap size={18} />}
              >
                Kelola Kelas
              </Button>
              <Button 
                variant="secondary" 
                onClick={() => setIsUserModalOpen(true)}
                icon={<Users size={18} />}
              >
                Kelola Petugas
              </Button>
            </>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center gap-3">
             <Calendar className="text-slate-400" size={20}/>
             <input 
                type="month" 
                value={filterMonth}
                onChange={e => setFilterMonth(e.target.value)}
                className="w-full bg-transparent focus:outline-none text-slate-700"
             />
          </div>
          <div className="flex-1 bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center gap-3">
             <Filter className="text-slate-400" size={20}/>
             <select 
               className="w-full bg-transparent focus:outline-none text-slate-700"
               value={filterClass}
               onChange={e => setFilterClass(e.target.value)}
             >
               <option value="">Semua Kelas</option>
               {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
             </select>
          </div>
        </div>

        {/* Records List */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Clock className="text-blue-500" size={20} />
              Riwayat ({filteredRecords.length})
            </h2>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <div className="inline-flex bg-slate-50 p-4 rounded-full mb-4">
                <Search size={32} />
              </div>
              <p>Belum ada data kepulangan.</p>
            </div>
          ) : (
            <>
              {/* Mobile View (Cards) */}
              <div className="block md:hidden divide-y divide-slate-100">
                {filteredRecords.map(record => (
                  <div key={record.id} className="p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-slate-900">{record.studentName}</h3>
                        <span className="inline-block px-2 py-0.5 rounded text-xs font-semibold bg-blue-50 text-blue-700 mt-1">
                          {record.className}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-slate-900">{record.time}</p>
                        <p className="text-xs text-slate-500">{record.date}</p>
                      </div>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-lg text-sm text-slate-600">
                      <span className="font-medium text-slate-700">Alasan:</span> {record.reason}
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Users size={12}/> {record.officerName}
                      </span>
                      {isAdmin && (
                        <button 
                          onClick={() => handleDeleteRecord(record.id)}
                          className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop View (Table) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4">Waktu</th>
                      <th className="px-6 py-4">Siswa</th>
                      <th className="px-6 py-4">Kelas</th>
                      <th className="px-6 py-4">Alasan</th>
                      <th className="px-6 py-4">Petugas</th>
                      {isAdmin && <th className="px-6 py-4 text-right">Aksi</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRecords.map(record => (
                      <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-slate-900">{record.date}</div>
                          <div className="text-xs text-slate-500">{record.time}</div>
                        </td>
                        <td className="px-6 py-4 font-medium text-slate-900">{record.studentName}</td>
                        <td className="px-6 py-4">
                           <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                             {record.className}
                           </span>
                        </td>
                        <td className="px-6 py-4 max-w-xs truncate" title={record.reason}>{record.reason}</td>
                        <td className="px-6 py-4">{record.officerName}</td>
                        {isAdmin && (
                          <td className="px-6 py-4 text-right">
                             <button 
                              onClick={() => handleDeleteRecord(record.id)}
                              className="text-red-500 hover:text-red-700 transition-colors"
                              title="Hapus"
                            >
                              <Trash2 size={18} />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </main>

      {/* --- MODALS --- */}

      {/* Input Modal */}
      <Modal 
        isOpen={isInputModalOpen} 
        onClose={() => setIsInputModalOpen(false)} 
        title="Input Data Kepulangan"
      >
        <form onSubmit={handleInputSubmit} className="space-y-4">
          <Input 
             label="Nama Siswa" 
             value={inputForm.studentName} 
             onChange={e => setInputForm({...inputForm, studentName: e.target.value})}
             required 
             placeholder="Nama lengkap..."
          />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Kelas</label>
            <select 
              className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              value={inputForm.className}
              onChange={e => setInputForm({...inputForm, className: e.target.value})}
              required
            >
              <option value="">Pilih Kelas</option>
              {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <Input 
             label="Alasan" 
             textarea
             value={inputForm.reason} 
             onChange={e => setInputForm({...inputForm, reason: e.target.value})}
             required 
             placeholder="Sakit, Izin keluarga, dll..."
          />
          <Button type="submit" className="w-full py-3" isLoading={loadingAction}>
            Simpan Data
          </Button>
        </form>
      </Modal>

      {/* Class Modal */}
      <Modal 
        isOpen={isClassModalOpen} 
        onClose={() => setIsClassModalOpen(false)} 
        title="Kelola Daftar Kelas"
      >
        <div className="space-y-6">
          <form onSubmit={handleAddClass} className="flex gap-2">
            <Input 
              label=""
              placeholder="Nama Kelas (7A, 8B...)" 
              value={classFormName}
              onChange={e => setClassFormName(e.target.value)}
              className="!mt-0"
              required
            />
            <Button type="submit" isLoading={loadingAction}>Tambah</Button>
          </form>

          <div className="space-y-2 max-h-[300px] overflow-y-auto">
             {classes.length === 0 && <p className="text-slate-400 text-center text-sm">Belum ada kelas.</p>}
             {classes.map(c => (
               <div key={c.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="font-medium text-slate-700">{c.name}</span>
                  <button onClick={() => handleDeleteClass(c.id)} className="text-red-500 hover:bg-red-100 p-1.5 rounded transition">
                    <Trash2 size={16} />
                  </button>
               </div>
             ))}
          </div>
        </div>
      </Modal>

      {/* User Modal */}
      <Modal 
        isOpen={isUserModalOpen} 
        onClose={() => setIsUserModalOpen(false)} 
        title="Kelola Petugas"
      >
        <div className="space-y-6">
          <div className="bg-blue-50 p-4 rounded-lg flex gap-3">
             <AlertCircle className="text-blue-600 shrink-0" size={20} />
             <p className="text-sm text-blue-800">Tambahkan akun untuk petugas piket. Mereka hanya bisa menginput data.</p>
          </div>

          <form onSubmit={handleAddUser} className="space-y-3 p-4 border border-slate-200 rounded-xl">
             <h4 className="font-semibold text-sm text-slate-700">Tambah Petugas Baru</h4>
             <Input 
               label="Username" 
               value={userForm.username}
               onChange={e => setUserForm({...userForm, username: e.target.value})}
               required
               placeholder="username"
             />
             <Input 
               label="Password" 
               type="password"
               value={userForm.password}
               onChange={e => setUserForm({...userForm, password: e.target.value})}
               required
               placeholder="min 6 karakter"
             />
             <Button type="submit" className="w-full" isLoading={loadingAction}>Tambah Petugas</Button>
          </form>

          <div>
            <h4 className="font-semibold text-sm text-slate-700 mb-3">Daftar Petugas</h4>
            <div className="space-y-2 max-h-[200px] overflow-y-auto">
              {users.filter(u => u.role !== UserRole.ADMIN).length === 0 && (
                <p className="text-slate-400 text-sm italic">Belum ada petugas tambahan.</p>
              )}
              {users.filter(u => u.role !== UserRole.ADMIN).map(u => (
                <div key={u.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-slate-400 border border-slate-200">
                        <Users size={14} />
                      </div>
                      <span className="font-medium text-slate-700">{u.username}</span>
                    </div>
                    <button onClick={() => handleDeleteUser(u.id)} className="text-red-500 hover:bg-red-100 p-1.5 rounded transition">
                      <Trash2 size={16} />
                    </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>

    </div>
  );
};