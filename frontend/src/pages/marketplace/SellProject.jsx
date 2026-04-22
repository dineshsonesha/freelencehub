import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FileText, Loader2, X } from 'lucide-react';
import { marketplaceApi } from '../../lib/api';
import { TECH_TAGS } from '../../constants/techTags';
import swal from '../../utils/swal';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { ensureFirebaseStorageAuth, storage, useFirebaseAnonymousUploadAuth } from '../../lib/firebase';

const CATEGORIES = [
  'E-commerce',
  'SaaS',
  'Dashboard',
  'AI Tool',
  'Mobile App',
  'Portfolio Template',
  'Other',
];

const MAX_BYTES_BY_KIND = {
  thumbnail: 10 * 1024 * 1024,
  video: 100 * 1024 * 1024,
  zip: 100 * 1024 * 1024,
};

const makeStoragePath = (kind, file) => {
  const safeName = String(file?.name || 'file')
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9._-]/g, '');
  return `market_uploads/${kind}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}_${safeName}`;
};

const uploadToFirebase = async (kind, file) => {
  const fileRef = ref(storage, makeStoragePath(kind, file));

  try {
    await uploadBytes(fileRef, file, { contentType: file?.type || undefined });
    return await getDownloadURL(fileRef);
  } catch (error) {
    const code = String(error?.code || '');
    const message = String(error?.message || '');
    const unauthorized = code.includes('storage/unauthorized') || message.includes('403');

    if (!unauthorized || !useFirebaseAnonymousUploadAuth) throw error;

    await ensureFirebaseStorageAuth();
    await uploadBytes(fileRef, file, { contentType: file?.type || undefined });
    return await getDownloadURL(fileRef);
  }
};

const deleteFirebaseFileByUrl = async (url) => {
  const value = String(url || '').trim();
  if (!value) return;

  // Only attempt deletion for Firebase Storage URLs/paths.
  const looksFirebaseStorage =
    value.startsWith('gs://') ||
    value.includes('firebasestorage.googleapis.com') ||
    value.includes('storage.googleapis.com');

  if (!looksFirebaseStorage) return;

  try {
    const fileRef = ref(storage, value);
    await deleteObject(fileRef);
  } catch {
    // Best-effort cleanup; ignore delete failures.
  }
};

export default function SellProject() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId');
  const isEdit = Boolean(projectId);

  const zipInputRef = useRef(null);
  const thumbnailInputRef = useRef(null);
  const demoVideoInputRef = useRef(null);

  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [techToAdd, setTechToAdd] = useState('');
  const [uploadMeta, setUploadMeta] = useState({
    zipName: '',
    thumbnailName: '',
    demoVideoName: '',
  });

  const [form, setForm] = useState({
    title: '',
    category: '',
    price: '',
    description: '',
    techStack: [],
    thumbnailUrl: '',
    demoVideoUrl: '',
    liveDemoUrl: '',
    repoUrl: '',
    filesBundleUrl: '',
  });

  useEffect(() => {
    if (!projectId) return;

    let active = true;
    setLoading(true);
    marketplaceApi.getProject(projectId)
      .then((res) => {
        if (!active) return;
        const project = res?.data || {};
        setForm({
          title: project.title || '',
          category: project.category || '',
          price: project.price || '',
          description: project.description || '',
          techStack: project.techStack || [],
          thumbnailUrl: project.thumbnailUrl || '',
          demoVideoUrl: project.demoVideoUrl || '',
          liveDemoUrl: project.liveDemoUrl || '',
          repoUrl: project.repoUrl || '',
          filesBundleUrl: project.filesBundleUrl || '',
        });
        setUploadMeta({
          zipName: project.filesBundleUrl ? 'Previously uploaded zip' : '',
          thumbnailName: project.thumbnailUrl ? 'Previously uploaded thumbnail' : '',
          demoVideoName: project.demoVideoUrl ? 'Previously uploaded video' : '',
        });
      })
      .catch(() => swal.error('Failed to load project', 'Project not found or inaccessible'))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [projectId]);

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const addTech = () => {
    if (!techToAdd) return;
    setForm((prev) => {
      if (prev.techStack.includes(techToAdd)) return prev;
      return { ...prev, techStack: [...prev.techStack, techToAdd] };
    });
    setTechToAdd('');
  };

  const removeTech = (tag) => {
    setForm((prev) => ({
      ...prev,
      techStack: prev.techStack.filter((item) => item !== tag),
    }));
  };

  const handleFilePick = async (kind, file) => {
    if (!file) return;

    if (kind === 'thumbnail' && !String(file.type || '').startsWith('image/')) {
      return swal.error('Invalid file type', 'Please choose a valid image file for thumbnail.');
    }

    if (kind === 'video' && !String(file.type || '').startsWith('video/')) {
      return swal.error('Invalid file type', 'Please choose a valid video file for demo video.');
    }

    if (kind === 'zip') {
      const ext = String(file.name || '').toLowerCase();
      const type = String(file.type || '').toLowerCase();
      const zipLike = ext.endsWith('.zip') || type.includes('zip') || type === 'application/octet-stream';
      if (!zipLike) {
        return swal.error('Invalid file type', 'Please choose a ZIP file for project bundle.');
      }
    }

    const allowedSize = MAX_BYTES_BY_KIND[kind] || (4 * 1024 * 1024);
    if (file.size > allowedSize) {
      const mb = Math.floor(allowedSize / (1024 * 1024));
      return swal.error('File too large', `Please choose a file up to ${mb}MB for this field.`);
    }

    try {
      setUploadingFile(true);

      const prevByKind = {
        thumbnail: { url: form.thumbnailUrl, nameKey: 'thumbnailName', fieldKey: 'thumbnailUrl' },
        video: { url: form.demoVideoUrl, nameKey: 'demoVideoName', fieldKey: 'demoVideoUrl' },
        zip: { url: form.filesBundleUrl, nameKey: 'zipName', fieldKey: 'filesBundleUrl' },
      };

      const previous = prevByKind[kind];

      // Clear old preview label while new upload is in progress for this field.
      if (previous?.nameKey) {
        setUploadMeta((prev) => ({ ...prev, [previous.nameKey]: '' }));
      }

      const downloadUrl = await uploadToFirebase(kind, file);

      if (kind === 'thumbnail') {
        setForm((prev) => ({ ...prev, thumbnailUrl: downloadUrl }));
        setUploadMeta((prev) => ({ ...prev, thumbnailName: file.name }));
      }

      if (kind === 'video') {
        setForm((prev) => ({ ...prev, demoVideoUrl: downloadUrl }));
        setUploadMeta((prev) => ({ ...prev, demoVideoName: file.name }));
      }

      if (kind === 'zip') {
        setForm((prev) => ({ ...prev, filesBundleUrl: downloadUrl }));
        setUploadMeta((prev) => ({ ...prev, zipName: file.name }));
      }

      if (previous?.url && previous.url !== downloadUrl) {
        await deleteFirebaseFileByUrl(previous.url);
      }

      swal.successToast('File uploaded successfully!');
    } catch (err) {
      const code = String(err?.code || '');
      const message = String(err?.message || '');
      const isStorageDenied = code.includes('storage/unauthorized') || message.includes('403');
      const isAnonDisabledByConfig = code.includes('auth/anonymous-disabled-by-config');
      const isAnonDisabled = code.includes('auth/admin-restricted-operation') || message.toLowerCase().includes('anonymous');

      if (isAnonDisabledByConfig) {
        swal.error(
          'Upload failed',
          'Firebase Storage denied upload (403). Set Storage Rules for market_uploads/* or enable VITE_FIREBASE_USE_ANON_AUTH=true if your rules require authenticated writes.'
        );
      } else if (isAnonDisabled) {
        swal.error(
          'Upload failed',
          'Firebase anonymous sign-in is disabled. Enable Anonymous provider in Firebase Authentication, or relax Storage rules for your upload path.'
        );
      } else if (isStorageDenied) {
        swal.error(
          'Upload failed',
          'Firebase Storage denied this upload. Check Storage Rules for market_uploads/* and ensure this origin is allowed.'
        );
      } else {
        swal.error('Upload failed', 'Unable to upload file to Firebase Storage. Please try again.');
      }
    } finally {
      setUploadingFile(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();

    if (!form.title.trim() || !form.description.trim() || !form.price) {
      return swal.error('Missing required fields', 'Please provide title, description and price.');
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        category: form.category || 'Other',
        price: Number(form.price),
        shortDescription: form.description.trim().slice(0, 180),
        description: form.description.trim(),
        techStack: form.techStack,
        features: [],
        thumbnailUrl: form.thumbnailUrl.trim(),
        demoVideoUrl: form.demoVideoUrl.trim(),
        liveDemoUrl: form.liveDemoUrl.trim(),
        repoUrl: form.repoUrl.trim(),
        filesIncluded: [],
        filesBundleUrl: form.filesBundleUrl.trim(),
      };

      if (isEdit) {
        await marketplaceApi.updateProject(projectId, payload);
        swal.successToast('Project updated successfully');
      } else {
        await marketplaceApi.createProject(payload);
        swal.successToast('Project submitted for approval');
      }

      navigate('/marketplace/projects');
    } catch (error) {
      swal.error('Failed to submit project', error.message || 'Please try again');
    } finally {
      setSaving(false);
    }
  };

  const inputCls = 'w-full px-4 py-3 border border-slate-300 dark:border-[#2A3446] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 dark:focus:border-indigo-500/70 transition-all bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600';
  const labelCls = 'block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2';
  const uploadBoxCls = 'w-full px-4 py-3 border border-slate-300 dark:border-[#2A3446] rounded-xl text-sm bg-slate-50 dark:bg-[#0F172A] text-slate-700 dark:text-slate-200 flex items-center justify-between gap-3';
  const renderUploadField = ({ label, kind, inputRef, accept }) => {
    const name = kind === 'thumbnail'
      ? uploadMeta.thumbnailName
      : kind === 'video'
        ? uploadMeta.demoVideoName
        : uploadMeta.zipName;

    const placeholder = kind === 'thumbnail'
      ? 'Upload thumbnail image'
      : kind === 'video'
        ? 'Upload demo video'
        : 'Upload zip file';

    return (
      <div>
        <label className={labelCls}>{label}</label>
        <div className={uploadBoxCls}>
          <span className="truncate text-slate-500 dark:text-slate-400">{name || placeholder}</span>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 text-indigo-600 dark:text-indigo-300 font-semibold"
          >
            <FileText className="w-4 h-4" /> Choose
          </button>
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={(event) => handleFilePick(kind, event.target.files?.[0])}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-indigo-500 to-violet-500" />
        {loading ? (
          <div className="p-8 text-sm text-slate-500 dark:text-slate-400"><Loader2 className="w-4 h-4 inline animate-spin mr-2" />Loading project data...</div>
        ) : (
          <form onSubmit={submit} className="p-8 space-y-6">
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div>
                  <label className={labelCls}>Project Title *</label>
                  <input className={inputCls} value={form.title} onChange={set('title')} placeholder="AI SaaS Admin Dashboard" />
                </div>
                <div>
                  <label className={labelCls}>Project Category *</label>
                  <select className={inputCls} value={form.category} onChange={set('category')}>
                    <option value="">Select category</option>
                    {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelCls}>Project Description *</label>
                <textarea rows={5} className={`${inputCls} h-auto py-3 resize-none`} value={form.description} onChange={set('description')} placeholder="Describe project architecture, modules, setup instructions..." />
              </div>

              <div>
                <label className={labelCls}>Tech Stack</label>
                <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-slate-50/40 dark:bg-[#0F172A]/50 p-3">
                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <select className={inputCls} value={techToAdd} onChange={(event) => setTechToAdd(event.target.value)}>
                      <option value="">Select technology</option>
                      {TECH_TAGS.filter((tag) => !form.techStack.includes(tag)).map((tag) => (
                        <option key={tag} value={tag}>{tag}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={addTech}
                      disabled={!techToAdd}
                      className="px-5 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      Add
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Add relevant technologies for better listing visibility.</p>
                  {form.techStack.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {form.techStack.map((tag) => (
                        <span key={tag} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
                          {tag}
                          <button type="button" onClick={() => removeTech(tag)} className="text-current/80 hover:text-current">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div>
                  <label className={labelCls}>Price (Rs.) *</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 font-medium">Rs.</span>
                    <input type="number" min="1" className={`${inputCls} pl-12`} value={form.price} onChange={set('price')} placeholder="5000" />
                  </div>
                </div>
                {renderUploadField({
                  label: 'Project Zip File',
                  kind: 'zip',
                  inputRef: zipInputRef,
                  accept: '.zip,application/zip,application/x-zip-compressed',
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {renderUploadField({
                  label: 'Thumbnail Image',
                  kind: 'thumbnail',
                  inputRef: thumbnailInputRef,
                  accept: 'image/*',
                })}

                {renderUploadField({
                  label: 'Demo Video',
                  kind: 'video',
                  inputRef: demoVideoInputRef,
                  accept: 'video/*',
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div>
                  <label className={labelCls}>Live Demo URL</label>
                  <input className={inputCls} value={form.liveDemoUrl} onChange={set('liveDemoUrl')} placeholder="https://demo.example.com" />
                </div>

                <div>
                  <label className={labelCls}>Git Repository URL (optional)</label>
                  <input className={inputCls} value={form.repoUrl} onChange={set('repoUrl')} placeholder="https://github.com/..." />
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 dark:border-[#2A3446] flex items-center justify-end gap-3">
              {uploadingFile && (
                <span className="text-xs text-indigo-500 animate-pulse font-medium mr-auto">
                  Uploading files to cloud... Please wait.
                </span>
              )}
              <button type="button" onClick={() => navigate('/marketplace/projects')} disabled={uploadingFile} className="px-6 py-2.5 text-slate-600 dark:text-slate-300 font-semibold border border-slate-200 dark:border-[#2A3446] hover:border-slate-300 dark:hover:border-slate-500 hover:bg-slate-50 dark:hover:bg-[#1E293B] rounded-xl transition-all disabled:opacity-50">
                Cancel
              </button>
              <button type="submit" disabled={saving || uploadingFile} className="flex items-center gap-2 px-8 py-2.5 bg-indigo-500 hover:bg-indigo-600 active:scale-95 text-white font-semibold rounded-xl transition-all shadow-md shadow-indigo-200/60 disabled:opacity-60 disabled:cursor-not-allowed">
                {(saving || uploadingFile) ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                {saving ? (isEdit ? 'Saving...' : 'Submitting...') : (isEdit ? 'Update Project' : 'Submit for Approval')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}