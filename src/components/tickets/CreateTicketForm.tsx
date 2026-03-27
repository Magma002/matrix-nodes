'use client';

import { useState } from 'react';
import { CreateTicketData } from '@/types/ticket';

interface CreateTicketFormProps {
  onSubmit: (ticketData: CreateTicketData) => Promise<void>;
  loading?: boolean;
}

export default function CreateTicketForm({ onSubmit, loading = false }: CreateTicketFormProps) {
  const [formData, setFormData] = useState<CreateTicketData>({
    subject: '',
    message: '',
    priority: 'medium',
    attachments: []
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.subject.trim() || !formData.message.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      setFormData({
        subject: '',
        message: '',
        priority: 'medium',
        attachments: []
      });
    } catch (error) {
      console.error('Failed to create ticket:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-300 bg-red-500/20 border-red-500/30';
      case 'medium': return 'text-yellow-300 bg-yellow-500/20 border-yellow-500/30';
      case 'low': return 'text-green-300 bg-green-500/20 border-green-500/30';
      default: return 'text-gray-300 bg-gray-500/20 border-gray-500/30';
    }
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6">
      <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
        <i className="fas fa-edit text-purple-400" />
        Create New Ticket
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="subject" className="block text-sm font-medium text-gray-300 mb-2">
            Subject *
          </label>
          <input
            type="text"
            id="subject"
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-gray-400"
            placeholder="Brief description of your issue"
            required
          />
        </div>

        <div>
          <label htmlFor="priority" className="block text-sm font-medium text-gray-300 mb-2">
            Priority
          </label>
          <select
            id="priority"
            value={formData.priority}
            onChange={(e) => setFormData({ ...formData, priority: e.target.value as 'low' | 'medium' | 'high' })}
            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-sm ${getPriorityColor(formData.priority)}`}
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
        </div>

        <div>
          <label htmlFor="message" className="block text-sm font-medium text-gray-300 mb-2">
            Description *
          </label>
          <textarea
            id="message"
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            rows={6}
            className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-gray-400"
            placeholder="Please provide detailed information about your issue..."
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Attachments (Optional)
          </label>
          <div className="border-2 border-dashed border-slate-600/50 rounded-lg p-6 text-center bg-slate-700/20 hover:bg-slate-700/30 transition-colors">
            <div className="flex flex-col items-center gap-2">
              <i className="fas fa-cloud-upload-alt text-gray-400 text-2xl" />
              <p className="text-sm text-gray-300">
                Drag and drop files here or click to browse
              </p>
              <p className="text-xs text-gray-400">
                Supported formats: Images, PDFs, Documents (Max 10MB)
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting || loading || !formData.subject.trim() || !formData.message.trim()}
            className="px-8 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:from-purple-600 hover:to-blue-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-slate-800 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all duration-300 flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Creating...
              </>
            ) : (
              <>
                <i className="fas fa-paper-plane" />
                Create Ticket
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}