import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Gift,
  Plus,
  Trash2,
} from 'lucide-react';
import { ExchangeGroup, WishlistItem } from '../types/exchange';
import { generateId } from '../utils/storage';

interface WishlistViewProps {
  exchange: ExchangeGroup;
  onUpdateWishlist: (
    participantId: string,
    wishlist: WishlistItem[],
    avoidNotes: string
  ) => void;
}

export const WishlistView: React.FC<WishlistViewProps> = ({
  exchange,
  onUpdateWishlist,
}) => {
  const activeParticipants = exchange.participants.filter(
    (p) => p.status === 'active'
  );
  const [selectedId, setSelectedId] = useState<string>(
    activeParticipants[0]?.id ?? ''
  );

  useEffect(() => {
    if (!activeParticipants.some((p) => p.id === selectedId)) {
      setSelectedId(activeParticipants[0]?.id ?? '');
    }
  }, [exchange.id, activeParticipants, selectedId]);

  const selectedParticipant = activeParticipants.find(
    (p) => p.id === selectedId
  );

  const [itemTitle, setItemTitle] = useState('');
  const [itemCategory, setItemCategory] = useState('Books & Stationery');
  const [itemPrice, setItemPrice] = useState('');
  const [itemNote, setItemNote] = useState('');
  const [avoidNotes, setAvoidNotes] = useState(
    selectedParticipant?.avoidNotes ?? ''
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  useEffect(() => {
    setAvoidNotes(selectedParticipant?.avoidNotes ?? '');
    setFormError(null);
    setSavedToast(null);
  }, [selectedId, selectedParticipant?.avoidNotes]);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedParticipant) return;

    if (itemTitle.trim().length < 2) {
      setFormError('Enter a gift idea title (at least 2 characters).');
      return;
    }

    let parsedPrice: number | undefined;
    if (itemPrice.trim()) {
      const n = Number(itemPrice);
      if (Number.isNaN(n) || n < 0) {
        setFormError('Estimated price must be a valid positive number.');
        return;
      }
      parsedPrice = n;
    }

    const newItem: WishlistItem = {
      id: generateId('wish'),
      title: itemTitle.trim(),
      category: itemCategory,
      estimatedPrice: parsedPrice,
      note: itemNote.trim() || undefined,
    };

    onUpdateWishlist(
      selectedParticipant.id,
      [...selectedParticipant.wishlist, newItem],
      avoidNotes.trim()
    );

    setItemTitle('');
    setItemPrice('');
    setItemNote('');
    setFormError(null);
    setSavedToast(`Added "${newItem.title}" to ${selectedParticipant.name}’s wishlist.`);
  };

  const handleDeleteItem = (itemId: string) => {
    if (!selectedParticipant) return;
    onUpdateWishlist(
      selectedParticipant.id,
      selectedParticipant.wishlist.filter((i) => i.id !== itemId),
      avoidNotes.trim()
    );
  };

  const handleSaveAvoidNotes = () => {
    if (!selectedParticipant) return;
    onUpdateWishlist(
      selectedParticipant.id,
      selectedParticipant.wishlist,
      avoidNotes.trim()
    );
    setSavedToast(`Saved allergy & avoid preferences for ${selectedParticipant.name}.`);
  };

  if (activeParticipants.length === 0) {
    return (
      <div className="rounded-2xl bg-white border border-[#0D1B2A]/10 p-10 text-center">
        <Gift className="w-8 h-8 text-[#C8A253] mx-auto mb-3" />
        <h1 className="font-display text-2xl font-semibold text-[#0D1B2A]">
          No Active Participants Yet
        </h1>
        <p className="mt-1.5 text-sm text-[#43505C]">
          Add participants to this exchange first so everyone can curate their gift preferences.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#0D1B2A]">
            Participant Wishlists
          </h1>
          <p className="mt-1 text-sm text-[#43505C]">
            Help your Secret Santa choose a gift you will genuinely use within the{' '}
            <span className="font-mono-num font-medium text-[#0D1B2A]">
              {exchange.currency}
              {exchange.minBudget}–{exchange.currency}
              {exchange.maxBudget}
            </span>{' '}
            budget.
          </p>
        </div>
      </div>

      {savedToast && (
        <div
          role="status"
          className="rounded-xl bg-[#ECFDF5] border border-[#15803D]/25 px-4 py-3 text-sm text-[#0B2822] flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
          <span>{savedToast}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Participant Selector List */}
        <div className="lg:col-span-4 rounded-2xl bg-white border border-[#0D1B2A]/10 p-4 shadow-xs">
          <p className="px-2 pb-2 text-xs font-medium text-[#6C7884]">
            Select Participant
          </p>
          <div className="space-y-1">
            {activeParticipants.map((p) => {
              const isSelected = p.id === selectedId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-left text-sm transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#0B2822] text-[#FAF7F0] font-semibold'
                      : 'text-[#0D1B2A] hover:bg-[#FAF7F0]'
                  }`}
                >
                  <span className="truncate">{p.name}</span>
                  <span
                    className={`font-mono-num text-xs shrink-0 ${
                      isSelected ? 'text-[#C8A253]' : 'text-[#6C7884]'
                    }`}
                  >
                    {p.wishlist.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Wishlist Editor for Selected Participant */}
        {selectedParticipant && (
          <div className="lg:col-span-8 space-y-5">
            {/* Add Item Form */}
            <form
              onSubmit={handleAddItem}
              noValidate
              className="rounded-2xl bg-white border border-[#0D1B2A]/10 p-6 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl font-semibold text-[#0D1B2A]">
                  {selectedParticipant.name}&apos;s Gift Preferences
                </h2>
                <span className="text-xs text-[#6C7884] font-mono-num">
                  {selectedParticipant.wishlist.length} saved
                </span>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="rounded-xl bg-[#FEF2F2] border border-[#FCA5A5] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
                >
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-6">
                  <label
                    htmlFor="wish-title"
                    className="block text-xs font-medium text-[#43505C] mb-1.5"
                  >
                    Gift Idea *
                  </label>
                  <input
                    id="wish-title"
                    type="text"
                    value={itemTitle}
                    onChange={(e) => setItemTitle(e.target.value)}
                    placeholder="e.g., Ceramic Pour-Over Dripper"
                    className="w-full rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor="wish-category"
                    className="block text-xs font-medium text-[#43505C] mb-1.5"
                  >
                    Category
                  </label>
                  <select
                    id="wish-category"
                    value={itemCategory}
                    onChange={(e) => setItemCategory(e.target.value)}
                    className="w-full rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
                  >
                    <option value="Books & Stationery">Books &amp; Stationery</option>
                    <option value="Coffee & Tea">Coffee &amp; Tea</option>
                    <option value="Desk & Tech">Desk &amp; Tech</option>
                    <option value="Home & Kitchen">Home &amp; Kitchen</option>
                    <option value="Studio & Craft">Studio &amp; Craft</option>
                    <option value="Treats & Snacks">Treats &amp; Snacks</option>
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor="wish-price"
                    className="block text-xs font-medium text-[#43505C] mb-1.5"
                  >
                    Est. Price ({exchange.currency})
                  </label>
                  <input
                    id="wish-price"
                    type="number"
                    min={0}
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                    placeholder={String(exchange.maxBudget)}
                    className="w-full font-mono-num rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                <div className="sm:col-span-9">
                  <label
                    htmlFor="wish-note"
                    className="block text-xs font-medium text-[#43505C] mb-1.5"
                  >
                    Preferred Color, Size, or Store Note
                  </label>
                  <input
                    id="wish-note"
                    type="text"
                    value={itemNote}
                    onChange={(e) => setItemNote(e.target.value)}
                    placeholder="e.g., Matte navy or cream finish, available at local bookstore"
                    className="w-full rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
                  />
                </div>

                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B2822] px-4 py-2.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#0D332B] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4 text-[#C8A253]" />
                    <span>Add Wish</span>
                  </button>
                </div>
              </div>
            </form>

            {/* Saved Wishlist Items */}
            <div className="rounded-2xl bg-white border border-[#0D1B2A]/10 p-6 shadow-xs">
              <h3 className="font-display text-lg font-semibold text-[#0D1B2A]">
                Saved Wishlist Items
              </h3>

              {selectedParticipant.wishlist.length === 0 ? (
                <p className="mt-3 text-sm text-[#6C7884]">
                  No wishlist items yet. Add 2–3 ideas above so their Secret Santa has helpful inspiration.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-[#0D1B2A]/8">
                  {selectedParticipant.wishlist.map((item) => {
                    const overBudget =
                      typeof item.estimatedPrice === 'number' &&
                      item.estimatedPrice > exchange.maxBudget;
                    return (
                      <div
                        key={item.id}
                        className="py-3.5 flex items-start justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-[#0D1B2A]">
                              {item.title}
                            </p>
                            <span className="text-xs text-[#6C7884]">
                              · {item.category}
                            </span>
                            {typeof item.estimatedPrice === 'number' && (
                              <span className="font-mono-num text-xs text-[#0B2822] font-medium">
                                · {exchange.currency}
                                {item.estimatedPrice}
                              </span>
                            )}
                          </div>
                          {item.note && (
                            <p className="mt-1 text-xs text-[#43505C]">
                              {item.note}
                            </p>
                          )}
                          {overBudget && (
                            <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#B45309]">
                              <AlertCircle className="w-3.5 h-3.5" />
                              <span>
                                Above max budget ({exchange.currency}
                                {exchange.maxBudget})
                              </span>
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          aria-label={`Remove ${item.title}`}
                          className="p-2 rounded-lg text-[#6C7884] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Avoid / Allergies Box */}
              <div className="mt-6 pt-5 border-t border-[#0D1B2A]/8">
                <label
                  htmlFor="avoid-notes"
                  className="block text-sm font-medium text-[#0D1B2A] mb-1.5"
                >
                  Allergies &amp; Things to Avoid
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    id="avoid-notes"
                    type="text"
                    value={avoidNotes}
                    onChange={(e) => setAvoidNotes(e.target.value)}
                    placeholder="e.g., Nut allergy, no scented candles, no coffee"
                    className="flex-1 rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleSaveAvoidNotes}
                    className="rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0] px-4 py-2.5 text-sm font-medium text-[#0D1B2A] hover:bg-[#F1ECE0] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Save Preferences
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
