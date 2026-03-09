'use client';

import { ProfileForm } from '@/components/customer/ProfileForm';
import { ChangePasswordForm } from '@/components/customer/ChangePasswordForm';

export default function ProfilePage(): React.JSX.Element {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Thong tin ca nhan</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        <ProfileForm />
        <ChangePasswordForm />
      </div>
    </div>
  );
}
