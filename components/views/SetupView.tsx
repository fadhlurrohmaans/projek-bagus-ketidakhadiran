import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { db } from '../../services/db';
import { UserRole } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface SetupViewProps {
  onSuccess: () => void;
}

export const SetupView: React.FC<SetupViewProps> = ({ onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ username: '', password: '', confirm: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirm) {
      setError('Password tidak cocok');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password minimal 6 karakter');
      return;
    }

    setLoading(true);
    try {
      await db.saveUser({
        id: Date.now().toString(),
        username: formData.username,
        password: formData.password,
        role: UserRole.ADMIN,
        createdAt: Date.now()
      });
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Gagal membuat admin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="bg-white max-w-md w-full rounded-2xl shadow-xl p-8 border border-slate-100">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 text-blue-600 mb-4">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Selamat Datang</h1>
          <p className="text-slate-500 mt-2">Silakan buat akun Admin untuk memulai sistem.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input 
            label="Username Admin" 
            value={formData.username}
            onChange={e => setFormData({...formData, username: e.target.value})}
            placeholder="Contoh: admin"
            required
          />
          <Input 
            label="Password" 
            type="password"
            value={formData.password}
            onChange={e => setFormData({...formData, password: e.target.value})}
            placeholder="Minimal 6 karakter"
            required
          />
          <Input 
            label="Konfirmasi Password" 
            type="password"
            value={formData.confirm}
            onChange={e => setFormData({...formData, confirm: e.target.value})}
            placeholder="Ulangi password"
            required
          />

          <Button type="submit" className="w-full py-3" isLoading={loading}>
            Buat Akun Admin
          </Button>
        </form>
      </div>
    </div>
  );
};