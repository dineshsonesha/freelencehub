<<<<<<< HEAD
import { useRef, useState } from 'react';
import { Camera, Mail, Phone, Calendar, User } from 'lucide-react';

function initials(name) {
	return (name || 'U')
		.split(' ')
		.map((word) => word[0])
		.join('')
		.slice(0, 2)
		.toUpperCase();
}

export default function ProfileHeader({
	name,
	role,
	email,
	phone,
	joinDate,
	availability,
	avatar,
	onAvatarChange,
	onEdit,
	subtitle,
	theme = 'emerald',
}) {
	const inputRef = useRef(null);
	const [dragging, setDragging] = useState(false);

	const styles = {
		emerald: {
			shell: 'border-emerald-500/15 shadow-[0_20px_60px_-24px_rgba(16,185,129,0.22)] dark:shadow-[0_20px_60px_-24px_rgba(16,185,129,0.35)]',
			gradient: 'from-[#10b981]/35 via-cyan-500/20 to-[#10b981]/15',
			roleBadge: 'bg-cyan-500/15 border-cyan-400/30 text-cyan-700 dark:text-cyan-200',
			availabilityBadge: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-700 dark:text-emerald-200',
			editBtn: 'bg-[#10b981] hover:bg-emerald-400 text-slate-950',
			avatarFallback: 'from-emerald-500/40 to-cyan-500/30 text-emerald-100',
			cameraHover: 'hover:border-emerald-400',
		},
		blue: {
			shell: 'border-indigo-500/15 shadow-[0_20px_60px_-24px_rgba(99,102,241,0.20)] dark:shadow-[0_20px_60px_-24px_rgba(99,102,241,0.35)]',
			gradient: 'from-indigo-500/35 via-blue-500/20 to-indigo-500/15',
			roleBadge: 'bg-indigo-500/15 border-indigo-400/30 text-indigo-700 dark:text-indigo-200',
			availabilityBadge: 'bg-blue-500/15 border-blue-400/30 text-blue-700 dark:text-blue-200',
			editBtn: 'bg-indigo-600 hover:bg-indigo-500 text-white',
			avatarFallback: 'from-indigo-500/35 to-blue-500/30 text-indigo-100',
			cameraHover: 'hover:border-indigo-400',
		},
	};
	const t = styles[theme] || styles.emerald;

	const readFile = (file) => {
		if (!file) return;
		if (!file.type?.startsWith('image/')) return;

		const reader = new FileReader();
		reader.onload = () => {
			const img = new Image();
			img.onload = () => {
				const maxSize = 720;
				const ratio = Math.min(1, maxSize / Math.max(img.width, img.height));
				const width = Math.round(img.width * ratio);
				const height = Math.round(img.height * ratio);

				const canvas = document.createElement('canvas');
				canvas.width = width;
				canvas.height = height;

				const ctx = canvas.getContext('2d');
				if (!ctx) {
					onAvatarChange?.(reader.result);
					return;
				}

				ctx.drawImage(img, 0, 0, width, height);
				const compressed = canvas.toDataURL('image/jpeg', 0.78);
				onAvatarChange?.(compressed);
			};

			img.src = String(reader.result || '');
		};
		reader.readAsDataURL(file);
	};

	return (
		<section className={`rounded-xl overflow-hidden border bg-white dark:bg-[#1e293b]/95 ${t.shell}`}>
			<div className={`h-20 bg-gradient-to-r ${t.gradient}`} />
			<div className="px-5 pb-5 -mt-10">
				<div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
					<div className="flex items-start gap-4 min-w-0">
						<div
							className={`relative w-20 h-20 rounded-2xl overflow-hidden border-2 ${dragging ? 'border-emerald-300' : 'border-slate-300 dark:border-slate-700'} bg-slate-100 dark:bg-slate-900/80`}
							onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
							onDragLeave={() => setDragging(false)}
							onDrop={(event) => {
								event.preventDefault();
								setDragging(false);
								readFile(event.dataTransfer.files?.[0]);
							}}
						>
							{avatar ? (
								<img src={avatar} alt={name} className="w-full h-full object-cover" />
							) : (
								<div className={`w-full h-full bg-gradient-to-br ${t.avatarFallback} flex items-center justify-center text-2xl font-black`}>
									{initials(name)}
								</div>
							)}
							<button
								onClick={() => inputRef.current?.click()}
								className={`absolute right-1.5 bottom-1.5 w-7 h-7 rounded-full bg-white/90 dark:bg-slate-900/85 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 flex items-center justify-center ${t.cameraHover}`}
							>
								<Camera className="w-3.5 h-3.5" />
							</button>
							<input
								ref={inputRef}
								type="file"
								accept="image/*"
								className="hidden"
								onChange={(event) => readFile(event.target.files?.[0])}
							/>
						</div>

						<div className="min-w-0 pt-1">
							<div className="flex items-center gap-2 flex-wrap">
								<h1 className="text-2xl font-black text-slate-900 dark:text-white truncate">{name}</h1>
								<span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border inline-flex items-center gap-1 ${t.roleBadge}`}>
									<User className="w-3 h-3" /> {role}
								</span>
								{availability ? (
									<span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${t.availabilityBadge}`}>
										{availability}
									</span>
								) : null}
							</div>
							{subtitle ? <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">{subtitle}</p> : null}
							<div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
								{email ? <span className="inline-flex items-center gap-1"><Mail className="w-3 h-3" /> {email}</span> : null}
								{phone ? <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3" /> {phone}</span> : null}
								{joinDate ? <span className="inline-flex items-center gap-1"><Calendar className="w-3 h-3" /> {joinDate}</span> : null}
							</div>
						</div>
					</div>

					<button
						onClick={onEdit}
						className={`px-4 py-2 rounded-lg text-sm font-bold ${t.editBtn}`}
					>
						Edit Profile
					</button>
				</div>
			</div>
		</section>
	);
=======
﻿import { useRef, useState } from 'react';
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
>>>>>>> dinesh-s
}
