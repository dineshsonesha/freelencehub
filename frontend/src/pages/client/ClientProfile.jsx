import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usersApi } from '../../lib/api';
import {
  Loader2, Save, Mail, Phone, Camera, Building2, MapPin,
  Globe, CheckCircle2, Calendar, Users, Briefcase,
} from 'lucide-react';
import Swal from 'sweetalert2';

export default function ClientProfile() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [editingAbout, setEditingAbout] = useState(false);
  const [aboutText, setAboutText] = useState('');
  const [savingAbout, setSavingAbout] = useState(false);
  const [picUrl, setPicUrl] = useState(user?.profilePicture || '');
  const [coverUrl, setCoverUrl] = useState('');
  const [editingPic, setEditingPic] = useState(false);
  const [editingCover, setEditingCover] = useState(false);
  const [savingPic, setSavingPic] = useState(false);

  useEffect(() => {
    if (!user?.id) {
      setLoadingProfile(false);
      return;
    }
    setLoadingProfile(true);
    usersApi.getProfile()
      .then((profileRes) => {
        const p = profileRes?.profile || {};
        setProfile(p);
        setAboutText(p.companyDescription || '');
        setCoverUrl(p.coverPhoto || '');
      })
      .catch(() => {})
      .finally(() => setLoadingProfile(false));
  }, [user?.id]);

  const saveAbout = async () => {
    setSavingAbout(true);
    try {
      await usersApi.update({ companyDescription: aboutText });
      setProfile(prev => ({ ...prev, companyDescription: aboutText }));
      setEditingAbout(false);
      Swal.fire({
        icon: 'success',
        title: 'Company description updated',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Update failed',
        text: err.message
      });
    } finally {
      setSavingAbout(false);
    }
  };

  const savePicture = async () => {
    setSavingPic(true);
    try {
      await usersApi.update({ profilePicture: picUrl });
      updateUser({ profilePicture: picUrl });
      setEditingPic(false);
      Swal.fire({
        icon: 'success',
        title: 'Profile picture updated',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Upload failed',
        text: err.message
      });
    } finally {
      setSavingPic(false);
    }
  };

  const saveCover = async () => {
    try {
      await usersApi.update({ coverPhoto: coverUrl });
      setProfile(prev => ({ ...prev, coverPhoto: coverUrl }));
      setEditingCover(false);
      Swal.fire({
        icon: 'success',
        title: 'Cover photo updated',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Upload failed',
        text: err.message
      });
    }
  };

  if (loadingProfile) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <Loader2 className="w-12 h-12 animate-spin text-emerald-600" />
      </div>
    );
  }

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'N/A';

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ═══════════════════ COVER PHOTO ═══════════════════ */}
      <div className="relative h-64 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 overflow-hidden">
        {coverUrl || profile?.coverPhoto ? (
          <img
            src={coverUrl || profile?.coverPhoto}
            alt="Cover"
            className="w-full h-full object-cover"
            onError={() => setCoverUrl('')}
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700" />
        )}
        
        {/* Cover Photo Edit Button */}
        <button
          onClick={() => setEditingCover(!editingCover)}
          className="absolute top-4 right-4 px-4 py-2 bg-white/90 hover:bg-white text-slate-700 rounded-lg font-medium text-sm flex items-center gap-2 shadow-lg transition-all"
        >
          <Camera className="w-4 h-4" />
          Edit cover
        </button>

        {/* Cover URL Editor */}
        {editingCover && (
          <div className="absolute top-16 right-4 bg-white rounded-xl shadow-2xl p-4 w-96 border border-slate-200">
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              Cover Photo URL
            </label>
            <input
              type="url"
              value={coverUrl}
              onChange={e => setCoverUrl(e.target.value)}
              placeholder="https://...cover-photo-url"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/30 focus:border-emerald-500 mb-3"
            />
            <div className="flex gap-2">
              <button
                onClick={saveCover}
                className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                Save
              </button>
              <button
                onClick={() => setEditingCover(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-semibold rounded-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ═══════════════════ MAIN CONTAINER ═══════════════════ */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ═══════════════════ HEADER CARD ═══════════════════ */}
        <div className="bg-white rounded-b-2xl shadow-lg -mt-20 relative z-10 border border-slate-200">
          <div className="p-8 pb-6">
            <div className="flex flex-col md:flex-row gap-6">
              
              {/* Company Logo */}
              <div className="relative -mt-20 shrink-0">
                <div className="w-40 h-40 rounded-2xl ring-4 ring-white bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center overflow-hidden shadow-xl">
                  {picUrl ? (
                    <img
                      src={picUrl}
                      alt={user?.name}
                      className="w-full h-full object-cover"
                      onError={() => setPicUrl('')}
                    />
                  ) : (
                    <Building2 className="w-20 h-20 text-emerald-700" />
                  )}
                </div>
                <button
                  onClick={() => setEditingPic(!editingPic)}
                  className="absolute bottom-2 right-2 p-2.5 bg-white hover:bg-slate-50 text-slate-700 rounded-full shadow-lg border border-slate-200 transition-all"
                >
                  <Camera className="w-4 h-4" />
                </button>

                {/* Logo URL Editor */}
                {editingPic && (
                  <div className="absolute top-0 left-44 bg-white rounded-xl shadow-2xl p-4 w-80 border border-slate-200 z-20">
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                      Company Logo URL
                    </label>
                    <input
                      type="url"
                      value={picUrl}
                      onChange={e => setPicUrl(e.target.value)}
                      placeholder="https://...logo-url"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/30 focus:border-emerald-500 mb-3"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={savePicture}
                        disabled={savingPic}
                        className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg disabled:opacity-60 flex items-center justify-center gap-2"
                      >
                        {savingPic ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Save
                      </button>
                      <button
                        onClick={() => setEditingPic(false)}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-semibold rounded-lg"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Company Info */}
              <div className="flex-1 pt-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h1 className="text-3xl font-black text-slate-900 mb-1">{profile?.companyName || user?.name}</h1>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg text-slate-600 font-medium">{profile?.industry || 'Technology Company'}</span>
                      {user?.emailVerified && (
                        <CheckCircle2 className="w-5 h-5 text-blue-500" title="Verified" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 mb-4">
                  {profile?.location && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <span>{profile.location}</span>
                    </div>
                  )}
                  {profile?.companySize && (
                    <div className="flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-slate-400" />
                      <span>{profile.companySize} employees</span>
                    </div>
                  )}
                  {user?.phone && (
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-slate-400" />
                      <span>{user.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <span>{user?.email}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>Member since {memberSince}</span>
                  </div>
                </div>

                {/* Company Website */}
                {profile?.website && (
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={profile.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      <Globe className="w-4 h-4" />
                      Company Website
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════════════ CONTENT SECTIONS ═══════════════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6 pb-12">
          
          {/* LEFT COLUMN */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* ABOUT COMPANY SECTION */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-slate-900">About Company</h2>
                {!editingAbout && (
                  <button
                    onClick={() => setEditingAbout(true)}
                    className="text-emerald-600 hover:text-emerald-700 text-sm font-semibold"
                  >
                    Edit
                  </button>
                )}
              </div>
              
              {editingAbout ? (
                <div>
                  <textarea
                    value={aboutText}
                    onChange={e => setAboutText(e.target.value)}
                    rows={6}
                    placeholder="Describe your company, what you do, your mission, and what makes you unique..."
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/30 focus:border-emerald-500 resize-none mb-3"
                  />
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => {
                        setEditingAbout(false);
                        setAboutText(profile?.companyDescription || '');
                      }}
                      className="px-4 py-2 text-slate-600 text-sm font-semibold hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={saveAbout}
                      disabled={savingAbout}
                      className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg disabled:opacity-60 flex items-center gap-2"
                    >
                      {savingAbout ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  {profile?.companyDescription ? (
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{profile.companyDescription}</p>
                  ) : (
                    <p className="text-slate-400 italic">
                      No company description added yet. Click Edit to add information about your company.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* COMPANY DETAILS */}
            {(profile?.industry || profile?.companySize || profile?.yearFounded) && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h2 className="text-xl font-bold text-slate-900 mb-4">Company Details</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {profile?.industry && (
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                        <Briefcase className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-0.5">Industry</p>
                        <p className="text-sm text-slate-900 font-semibold">{profile.industry}</p>
                      </div>
                    </div>
                  )}
                  {profile?.companySize && (
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                        <Users className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-0.5">Company Size</p>
                        <p className="text-sm text-slate-900 font-semibold">{profile.companySize} employees</p>
                      </div>
                    </div>
                  )}
                  {profile?.yearFounded && (
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-0.5">Founded</p>
                        <p className="text-sm text-slate-900 font-semibold">{profile.yearFounded}</p>
                      </div>
                    </div>
                  )}
                  {profile?.location && (
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-amber-100 text-amber-600 rounded-lg">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-0.5">Location</p>
                        <p className="text-sm text-slate-900 font-semibold">{profile.location}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN - Contact & Info */}
          <div className="space-y-6">
            
            {/* Contact Information */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Contact Information</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-0.5">Email</p>
                    <p className="text-sm text-slate-900 font-medium break-all">{user?.email}</p>
                  </div>
                </div>
                {user?.phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-0.5">Phone</p>
                      <p className="text-sm text-slate-900 font-medium">{user.phone}</p>
                    </div>
                  </div>
                )}
                {profile?.website && (
                  <div className="flex items-start gap-3">
                    <Globe className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-0.5">Website</p>
                      <a
                        href={profile.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-emerald-600 font-medium hover:underline break-all"
                      >
                        {profile.website.replace(/^https?:\/\//, '')}
                      </a>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-0.5">Member Since</p>
                    <p className="text-sm text-slate-900 font-medium">{memberSince}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Badge/Status */}
            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl border border-emerald-200 p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-3 bg-emerald-600 text-white rounded-xl">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-emerald-900">Client Profile</h3>
                  <p className="text-sm text-emerald-700">Business Account</p>
                </div>
              </div>
              {user?.emailVerified && (
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-sm text-slate-700 font-medium">Verified Account</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

