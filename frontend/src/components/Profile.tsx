import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Phone, Mail, Calendar, CreditCard, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../lib/api';

const profileSchema = z.object({
  full_name: z.string().min(2, 'Full name must be at least 2 characters'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  date_of_birth: z.string().optional(),
  passport_number: z.string().optional(),
  nationality: z.string().optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

interface Profile {
  id: number;
  user_id: number;
  full_name: string;
  email: string;
  phone: string;
  date_of_birth: string | null;
  passport_number: string | null;
  nationality: string | null;
  updated_at: string;
}

const Profile: React.FC = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/profile');
      const profileData = response.data;
      setProfile(profileData);
      
      // Set form values
      setValue('full_name', profileData.full_name || '');
      setValue('phone', profileData.phone || '');
      setValue('date_of_birth', profileData.date_of_birth || '');
      setValue('passport_number', profileData.passport_number || '');
      setValue('nationality', profileData.nationality || '');
    } catch (error: any) {
      toast.error('Failed to load profile');
      console.error('Fetch profile error:', error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: ProfileForm) => {
    setSaving(true);
    try {
      await api.put('/profile', data);
      toast.success('Profile updated successfully!');
      fetchProfile(); // Refresh profile data
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center space-x-2">
        <User className="h-6 w-6 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <User className="inline h-4 w-4 mr-1" />
                Full Name
              </label>
              <input
                {...register('full_name')}
                type="text"
                className="input-field"
                placeholder="John Doe"
              />
              {errors.full_name && (
                <p className="mt-1 text-sm text-red-600">{errors.full_name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Mail className="inline h-4 w-4 mr-1" />
                Email Address
              </label>
              <input
                type="email"
                value={profile?.email || ''}
                disabled
                className="input-field bg-gray-50 cursor-not-allowed"
              />
              <p className="mt-1 text-xs text-gray-500">Email cannot be changed</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Phone className="inline h-4 w-4 mr-1" />
                Phone Number
              </label>
              <input
                {...register('phone')}
                type="tel"
                className="input-field"
                placeholder="+1 (555) 123-4567"
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Calendar className="inline h-4 w-4 mr-1" />
                Date of Birth
              </label>
              <input
                {...register('date_of_birth')}
                type="date"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <CreditCard className="inline h-4 w-4 mr-1" />
                Passport Number
              </label>
              <input
                {...register('passport_number')}
                type="text"
                className="input-field"
                placeholder="A12345678"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <MapPin className="inline h-4 w-4 mr-1" />
                Nationality
              </label>
              <input
                {...register('nationality')}
                type="text"
                className="input-field"
                placeholder="United States"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={fetchProfile}
              className="btn-secondary"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        {profile?.updated_at && (
          <div className="mt-6 pt-6 border-t">
            <p className="text-sm text-gray-500">
              Last updated: {new Date(profile.updated_at).toLocaleString()}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;