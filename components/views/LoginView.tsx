import React, { useState } from 'react';
import { Lock, School } from 'lucide-react';
import { db } from '../../services/db';
import { User } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface LoginViewProps {
  onLogin: (user: User) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Simulate async network request
    setTimeout(() => {
      const users = db.getUsers();
      const user = users.find(u => 
        u.username.toLowerCase() === formData.username.toLowerCase() && 
        u.password === formData.password
      );

      if (user) {
        onLogin(user);
      } else {
        setError('Username atau password salah');
        setLoading(false);
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="bg-white max-w-md w-full rounded-2xl shadow-xl p-8 border border-slate-100">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 text-blue-600 mb-4">
            <School size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Catatan Pulang Cepat</h1>
          <p className="text-slate-500 mt-2">Silakan login untuk mengakses sistem</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input 
            label="Username" 
            value={formData.username}
            onChange={e => setFormData({...formData, username: e.target.value})}
            placeholder="Masukkan username anda"
            required
          />
          <Input 
            label="Password" 
            type="password"
            value={formData.password}
            onChange={e => setFormData({...formData, password: e.target.value})}
            placeholder="Masukkan password anda"
            required
          />

          <Button type="submit" className="w-full py-3" icon={<Lock size={18}/>} isLoading={loading}>
            Masuk
          </Button>
        </form>
        
        <div className="mt-8 text-center text-xs text-slate-400">
          &copy; {new Date().getFullYear()} SMPN 52 Jakarta
        </div>
      </div>
    </div>
  );
};