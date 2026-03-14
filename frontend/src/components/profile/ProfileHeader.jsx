import { useRef, useState } from 'react';
import { Camera } from 'lucide-react';

const compressImage = (file) =>
  new Promise((resolve) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = (e) => {
      img.src = e.target.result;
      img.onload = () => {
        const MAX = 720;
        const scale = Math.min(1, MAX / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
    };
    reader.readAsDataURL(file);
  });

export default function ProfileHeader({
  name,
  role,
  email,
  phone,
  joinDate,
  availability,
  avatar,
  subtitle,
  theme = 'emerald',
  onAvatarChange,
  onEdit,
}) {
  const fileRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [localAvatar, setLocalAvatar] = useState(null);

  const accentRing = theme === 'blue' ? 'ring-indigo-500/40' : 'ring-emerald-500/40';
  const accentBadge =
    theme === 'blue'
      ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 border border-indigo-400/20'
      : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-200 border border-emerald-400/20';
  const accentHover = theme === 'blue' ? 'hover:bg-indigo-500/10' : 'hover:bg-emerald-500/10';
  const borderClass = theme === 'blue' ? 'border-indigo-500/15' : 'border-emerald-500/15';

  const processFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setUploading(true);
    try {
      const compressed = await compressImage(file);
      setLocalAvatar(compressed);
      await onAvatarChange?.(compressed);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    processFile(event.dataTransfer.files[0]);
  };

  const displayAvatar = localAvatar || avatar;

  const availabilityColor =
    availability === 'Available'
      ? 'bg-emerald-500'
      : availability === 'Busy'
      ? 'bg-amber-500'
      : 'bg-slate-400';

  return (
    <section className={`rounded-xl border ${borderClass} bg-white dark:bg-[#1e293b]/90 shadow-sm px-5 py-4`}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        {/* Avatar */}
        <div
          className={`relative shrink-0 cursor-pointer rounded-full ring-2 ${accentRing} ${dragging ? 'scale-105 ring-4' : ''} transition-all`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
        >
          <div className="w-20 h-20 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
            {displayAvatar ? (
              <img src={displayAvatar} alt={name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl font-bold text-slate-500 dark:text-slate-300">
                {name?.[0]?.toUpperCase() || '?'}
              </span>
            )}
          </div>
          <button
            type="button"
            className={`absolute bottom-0 right-0 w-6 h-6 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 flex items-center justify-center shadow ${uploading ? 'animate-spin' : ''}`}
          >
            <Camera className="w-3 h-3 text-slate-500 dark:text-slate-400" />
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => processFile(e.target.files[0])}
          />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-black text-slate-900 dark:text-white truncate">{name}</h2>
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${accentBadge}`}>{role}</span>
            {availability && (
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <span className={`w-2 h-2 rounded-full ${availabilityColor}`} />
                {availability}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 truncate">{subtitle}</p>
          )}
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-slate-500 dark:text-slate-400">
            {email && <span>{email}</span>}
            {phone && <span>{phone}</span>}
            {joinDate && <span>{joinDate}</span>}
          </div>
        </div>

        {onEdit && (
          <button
            onClick={onEdit}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 ${accentHover} transition-colors`}
          >
            Edit
          </button>
        )}
      </div>
    </section>
  );
}
