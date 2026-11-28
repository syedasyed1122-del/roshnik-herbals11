import React, { useState, useEffect } from 'react';
import { formatDate } from '../../utils/format';

interface Inquiry {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

export function AdminInquiries() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);

  useEffect(() => {
    fetch('/api/admin/inquiries')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setInquiries(data))
      .catch((err) => console.error('Failed to load inquiries:', err));
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-navy mb-6">Customer Inquiries</h1>

      <div className="space-y-4">
        {inquiries.map((inquiry) => (
          <div key={inquiry.id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3">
                <h3 className="font-semibold text-navy">{inquiry.name}</h3>
                <span className="text-xs text-gray-500">({inquiry.email})</span>
              </div>
              <p className="text-gray-700 text-sm mt-2">{inquiry.message}</p>
            </div>

            <span className="text-xs text-gray-500 font-medium">
              {formatDate(inquiry.createdAt, true)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}