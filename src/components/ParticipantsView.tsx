import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Edit3,
  Eye,
  EyeOff,
  KeyRound,
  Search,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { ExchangeGroup, Participant } from '../types/exchange';
import { generateId, generatePin } from '../utils/storage';

interface ParticipantsViewProps {
  exchange: ExchangeGroup;
  onAddParticipant: (participant: Participant) => void;
  onUpdateParticipant: (participant: Participant) => void;
  onRemoveParticipant: (participantId: string) => void;
  onGoToRedraw: () => void;
}

export const ParticipantsView: React.FC<ParticipantsViewProps> = ({
  exchange,
  onAddParticipant,
  onUpdateParticipant,
  onRemoveParticipant,
  onGoToRedraw,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [roleNote, setRoleNote] = useState('');
  const [pin, setPin] = useState(() => generatePin());
  const [editingId, setEditingId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'dropped'>('all');
  const [visiblePins, setVisiblePins] = useState<Record<string, boolean>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const activeCount = exchange.participants.filter((p) => p.status === 'active').length;

  const resetForm = () => {
    setName('');
    setEmail('');
    setRoleNote('');
    setPin(generatePin());
    setEditingId(null);
    setFormError(null);
  };

  const handleStartEdit = (p: Participant) => {
    setEditingId(p.id);
    setName(p.name);
    setEmail(p.email);
    setRoleNote(p.roleNote);
    setPin(p.pin);
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPin = pin.trim();

    if (trimmedName.length < 2) {
      setFormError('Participant name must be at least 2 characters.');
      return;
    }

    const duplicate = exchange.participants.some(
      (p) =>
        p.id !== editingId &&
        p.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (duplicate) {
      setFormError(
        `"${trimmedName}" is already in this exchange circle. Use a distinct name or initial.`
      );
      return;
    }

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address or leave it blank.');
      return;
    }

    if (!/^\d{4}$/.test(trimmedPin)) {
      setFormError('Reveal PIN must be exactly 4 digits (e.g., 1042).');
      return;
    }

    if (editingId) {
      const existing = exchange.participants.find((p) => p.id === editingId);
      if (!existing) return;
      onUpdateParticipant({
        ...existing,
        name: trimmedName,
        email: trimmedEmail,
        roleNote: roleNote.trim(),
        pin: trimmedPin,
      });
    } else {
      onAddParticipant({
        id: generateId('p'),
        name: trimmedName,
        email: trimmedEmail,
        roleNote: roleNote.trim() || 'Participant',
        pin: trimmedPin,
        status: 'active',
        wishlist: [],
        avoidNotes: '',
        hasViewedMatch: false,
      });
    }

    resetForm();
  };

  const filteredParticipants = exchange.participants.filter((p) => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.roleNote.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleConfirmDelete = (participant: Participant) => {
    if (exchange.draw && participant.status === 'active') {
      setPendingDeleteId(participant.id);
      return;
    }
    onRemoveParticipant(participant.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#0D1B2A]">
            Participants
          </h1>
          <p className="mt-1 text-sm text-[#43505C]">
            Add, edit, or remove circle members. Each participant receives a private 4-digit PIN for envelope reveal.
          </p>
        </div>
        <div className="text-sm font-mono-num text-[#0B2822] font-medium">
          {activeCount} active · {exchange.participants.length} total
        </div>
      </div>

      {exchange.draw && (
        <div className="rounded-xl bg-[#FAF7F0] border border-[#C8A253]/45 px-4 py-3 text-sm text-[#0D1B2A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#B58E3E] shrink-0 mt-0.5 sm:mt-0" />
            <span>
              A Secret Draw is currently active. If someone drops out, use{' '}
              <strong>Safe Redraw</strong> to preserve unaffected pairings.
            </span>
          </div>
          <button
            type="button"
            onClick={onGoToRedraw}
            className="text-xs font-semibold text-[#0B2822] underline underline-offset-2 shrink-0 cursor-pointer"
          >
            Open Safe Redraw
          </button>
        </div>
      )}

      {/* Add / Edit Participant Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl bg-white border border-[#0D1B2A]/10 p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#0D1B2A]">
            {editingId ? 'Edit Participant' : 'Add Participant'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-medium text-[#43505C] hover:text-[#0D1B2A] cursor-pointer"
            >
              Cancel Editing
            </button>
          )}
        </div>

        {formError && (
          <p
            role="alert"
            className="rounded-xl bg-[#FEF2F2] border border-[#FCA5A5] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
          >
            {formError}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-3">
            <label
              htmlFor="p-name"
              className="block text-xs font-medium text-[#43505C] mb-1.5"
            >
              Full Name *
            </label>
            <input
              id="p-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Priya Nair"
              className="w-full rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
            />
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="p-email"
              className="block text-xs font-medium text-[#43505C] mb-1.5"
            >
              Email (Optional)
            </label>
            <input
              id="p-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="priya@example.edu"
              className="w-full rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="p-role"
              className="block text-xs font-medium text-[#43505C] mb-1.5"
            >
              Group / Note
            </label>
            <input
              id="p-role"
              type="text"
              value={roleNote}
              onChange={(e) => setRoleNote(e.target.value)}
              placeholder="Design Team"
              className="w-full rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="p-pin"
              className="block text-xs font-medium text-[#43505C] mb-1.5"
            >
              4-Digit Reveal PIN
            </label>
            <div className="flex items-center gap-1.5">
              <input
                id="p-pin"
                type="text"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                className="w-full font-mono-num rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setPin(generatePin())}
                title="Generate random PIN"
                className="p-2.5 rounded-xl border border-[#0D1B2A]/15 text-[#43505C] hover:text-[#0D1B2A] hover:bg-[#FAF7F0] cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-2">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2822] px-4 py-2.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#0D332B] transition-colors cursor-pointer whitespace-nowrap"
            >
              {editingId ? (
                <>
                  <Check className="w-4 h-4 text-[#C8A253]" />
                  <span>Save</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 text-[#C8A253]" />
                  <span>Add Member</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Roster Table */}
      <div className="rounded-2xl bg-white border border-[#0D1B2A]/10 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#0D1B2A]/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#6C7884] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search participants..."
              className="w-full rounded-xl border border-[#0D1B2A]/12 bg-[#FAF7F0]/60 pl-9 pr-3.5 py-2 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#FAF7F0] rounded-xl border border-[#0D1B2A]/8">
            {(['all', 'active', 'dropped'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg capitalize transition-colors cursor-pointer ${
                  statusFilter === tab
                    ? 'bg-white text-[#0D1B2A] shadow-xs'
                    : 'text-[#43505C] hover:text-[#0D1B2A]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {filteredParticipants.length === 0 ? (
          <div className="p-10 text-center">
            <div className="w-11 h-11 rounded-full bg-[#FAF7F0] border border-[#0D1B2A]/10 flex items-center justify-center mx-auto mb-3">
              <Users className="w-5 h-5 text-[#0B2822]" />
            </div>
            <p className="font-display text-lg font-medium text-[#0D1B2A]">
              No matching participants
            </p>
            <p className="mt-1 text-sm text-[#6C7884]">
              {exchange.participants.length === 0
                ? 'Add at least 2 participants above to begin building your Secret Santa circle.'
                : 'Try clearing your search or switching the status filter.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#0D1B2A]/8 text-xs font-medium text-[#6C7884] bg-[#FAF7F0]/60">
                  <th className="py-3 px-5">Participant</th>
                  <th className="py-3 px-4">Group / Note</th>
                  <th className="py-3 px-4">Wishlist</th>
                  <th className="py-3 px-4">Reveal PIN</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0D1B2A]/8 text-sm">
                {filteredParticipants.map((p) => {
                  const pinVisible = Boolean(visiblePins[p.id]);
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-[#FAF7F0]/50 transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <p className="font-medium text-[#0D1B2A]">{p.name}</p>
                        {p.email && (
                          <p className="text-xs text-[#6C7884]">{p.email}</p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[#43505C]">
                        {p.roleNote || '—'}
                      </td>
                      <td className="py-3.5 px-4 font-mono-num text-xs text-[#43505C]">
                        {p.wishlist.length} item{p.wishlist.length === 1 ? '' : 's'}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="inline-flex items-center gap-1.5 font-mono-num text-xs text-[#0D1B2A]">
                          <span>{pinVisible ? p.pin : '••••'}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setVisiblePins((prev) => ({
                                ...prev,
                                [p.id]: !prev[p.id],
                              }))
                            }
                            aria-label={pinVisible ? 'Hide PIN' : 'Show PIN'}
                            className="p-1 text-[#6C7884] hover:text-[#0D1B2A] cursor-pointer"
                          >
                            {pinVisible ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        {p.status === 'active' ? (
                          <span className="text-[#0B2822] font-medium">
                            Active
                          </span>
                        ) : (
                          <span className="text-[#9A3412] font-medium">
                            Dropped Out
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        {pendingDeleteId === p.id ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setPendingDeleteId(null);
                                onGoToRedraw();
                              }}
                              className="text-xs font-semibold text-[#0B2822] hover:underline cursor-pointer"
                            >
                              Safe Redraw
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setPendingDeleteId(null);
                                onRemoveParticipant(p.id);
                              }}
                              className="text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer"
                            >
                              Remove &amp; Clear Draw
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDeleteId(null)}
                              className="text-xs text-[#6C7884] hover:text-[#0D1B2A] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleStartEdit(p)}
                              aria-label={`Edit ${p.name}`}
                              className="p-2 rounded-lg text-[#43505C] hover:text-[#0D1B2A] hover:bg-[#FAF7F0] cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleConfirmDelete(p)}
                              aria-label={`Remove ${p.name}`}
                              className="p-2 rounded-lg text-[#43505C] hover:text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
