import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usersApi, reviewsApi } from '../../lib/api';
import {
  Loader2, Save, Mail, Phone, MapPin, Camera, Edit3, X,
  Github, Globe, Briefcase, Code2, CheckCircle2, Star, DollarSign,
  Calendar, Linkedin, Award, GraduationCap, Clock, TrendingUp, Target, Shield
} from 'lucide-react';

export default function DeveloperProfile() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [ratingData, setRatingData] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  
  // Edit states
  const [editingBio, setEditingBio] = useState(false);
  const [bioText, setBioText] = useState('');
  const [savingBio, setSavingBio] = useState(false);
  
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleText, setTitleText] = useState('');
  
  const [editingRate, setEditingRate] = useState(false);
  const [rateValue, setRateValue] = useState(0);
  
  const [editingAvailability, setEditingAvailability] = useState(false);
  const [availabilityValue, setAvailabilityValue] = useState('Available');
  
  const [editingPic, setEditingPic] = useState(false);
  const [picUrl, setPicUrl] = useState('');
  
  const [editingSkills, setEditingSkills] = useState(false);
  const [skillsText, setSkillsText] = useState('');

  useEffect(() => {
    if (!user?.id) {
      setLoadingProfile(false);
      return;
    }

    setLoadingProfile(true);
    
    // Fetch profile first, then ratings (ratings might fail if no reviews exist)
    usersApi.getProfile()
      .then((profileRes) => {
        const userData = profileRes?.user;
        const profileData = profileRes?.profile || {};
        
        setProfile({ ...userData, ...profileData });
        setBioText(profileData.bio || '');
        setTitleText(profileData.professionalTitle || 'Full-Stack Developer');
        setRateValue(profileData.hourlyRate || 0);
        setAvailabilityValue(profileData.availability || 'Available');
        setSkillsText((profileData.skills || []).join(', '));
        setPicUrl(userData.profilePicture || '');
        
        // Try to fetch ratings, but don't fail if it errors
        reviewsApi.getDevRating(user.id)
          .then((ratingRes) => {
            setRatingData(ratingRes?.data || null);
          })
          .catch((err) => {
            console.log('No ratings yet:', err.message);
            setRatingData(null);
          });
      })
      .catch((err) => {
        console.error('Error fetching profile:', err);
        alert('Failed to load profile: ' + err.message);
      })
      .finally(() => {
        setLoadingProfile(false);
      });
  }, [user]);

  const saveBio = async () => {
    if (!user?.userId) return;
    setSavingBio(true);
    try {
      await usersApi.update({ bio: bioText });
      setProfile({ ...profile, bio: bioText });
      setEditingBio(false);
    } catch (err) {
      console.error('Error saving bio:', err);
      alert('Failed to save bio');
    } finally {
      setSavingBio(false);
    }
  };

  const saveTitle = async () => {
    if (!user?.userId) return;
    try {
      await usersApi.update({ professionalTitle: titleText });
      setProfile({ ...profile, professionalTitle: titleText });
      setEditingTitle(false);
    } catch (err) {
      console.error('Error saving title:', err);
      alert('Failed to save title');
    }
  };

  const saveRate = async () => {
    if (!user?.userId) return;
    try {
      await usersApi.update({ hourlyRate: Number(rateValue) });
      setProfile({ ...profile, hourlyRate: Number(rateValue) });
      setEditingRate(false);
    } catch (err) {
      console.error('Error saving rate:', err);
      alert('Failed to save rate');
    }
  };

  const saveAvailability = async () => {
    if (!user?.userId) return;
    try {
      await usersApi.update({ availability: availabilityValue });
      setProfile({ ...profile, availability: availabilityValue });
      setEditingAvailability(false);
    } catch (err) {
      console.error('Error saving availability:', err);
      alert('Failed to save availability');
    }
  };

  const savePicture = async () => {
    if (!user?.userId || !picUrl.trim()) return;
    try {
      await usersApi.update({ profilePicture: picUrl });
      setProfile({ ...profile, profilePicture: picUrl });
      updateUser({ profilePicture: picUrl });
      setEditingPic(false);
      setPicUrl('');
    } catch (err) {
      console.error('Error saving picture:', err);
      alert('Failed to save picture');
    }
  };

  const saveSkills = async () => {
    if (!user?.userId) return;
    try {
      const skillsArray = skillsText.split(',').map(s => s.trim()).filter(Boolean);
      await usersApi.update({ skills: skillsArray });
      setProfile({ ...profile, skills: skillsArray });
      setEditingSkills(false);
    } catch (err) {
      console.error('Error saving skills:', err);
      alert('Failed to save skills');
    }
  };

  if (loadingProfile) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <Loader2 className="w-12 h-12 animate-spin text-purple-600" />
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <div className="max-w-7xl mx-auto mt-8 px-4">
        <div className="bg-yellow-50 text-yellow-800 p-6 rounded-xl border border-yellow-200">
          <p className="font-semibold">Please log in to view your profile</p>
        </div>
      </div>
    );
  }

  const avgRating = ratingData ? Number(ratingData.averageRating || 0) : 0;
  const totalReviews = ratingData ? Number(ratingData.totalReviews || 0) : 0;
  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'N/A';

  const availabilityStyles = {
    'Available': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Busy': 'bg-amber-50 text-amber-700 border-amber-200',
    'Not Available': 'bg-red-50 text-red-700 border-red-200'
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* ════════════════════ LEFT SIDEBAR ════════════════════ */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg sticky top-8">
            
            {/* Avatar */}
            <div className="flex justify-center mb-6">
              <div className="relative group">
                <div className="w-32 h-32 rounded-2xl ring-4 ring-purple-100 bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center overflow-hidden shadow-xl">
                  {profile.profilePicture
                    ? <img src={profile.profilePicture} alt={profile.name} className="w-full h-full object-cover" />
                    : <span className="text-5xl font-black text-purple-700">{profile.name?.[0]?.toUpperCase()}</span>
                  }
                </div>
                <button
                  onClick={() => setEditingPic(true)}
                  className="absolute -bottom-2 -right-2 p-2 bg-purple-600 text-white rounded-full shadow-lg hover:bg-purple-700 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Profile Picture Modal */}
            {editingPic && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl p-6 max-w-md w-full">
                  <h3 className="text-lg font-bold mb-4">Update Profile Picture</h3>
                  <input
                    type="text"
                    value={picUrl}
                    onChange={(e) => setPicUrl(e.target.value)}
                    placeholder="Enter image URL"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg mb-4"
                  />
                  <div className="flex gap-3">
                    <button onClick={savePicture} className="flex-1 bg-purple-600 text-white py-2 rounded-lg font-semibold hover:bg-purple-700">
                      Save
                    </button>
                    <button onClick={() => { setEditingPic(false); setPicUrl(''); }} className="flex-1 bg-slate-200 text-slate-700 py-2 rounded-lg font-semibold hover:bg-slate-300">
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {/* Name */}
            <h1 className="text-2xl font-black text-slate-900 text-center mb-3">{profile.name}</h1>
            
            {/* Professional Title (Editable) */}
            <div className="text-center mb-4">
              {editingTitle ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={titleText}
                    onChange={(e) => setTitleText(e.target.value)}
                    className="flex-1 px-3 py-1 border border-purple-300 rounded-lg text-sm text-center"
                  />
                  <button onClick={saveTitle} className="p-1 text-emerald-600 hover:bg-emerald-50 rounded">
                    <Save className="w-4 h-4" />
                  </button>
                  <button onClick={() => setEditingTitle(false)} className="p-1 text-red-600 hover:bg-red-50 rounded">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2 group">
                  <p className="text-slate-600 font-semibold">{profile.professionalTitle || 'Full-Stack Developer'}</p>
                  <button onClick={() => setEditingTitle(true)} className="opacity-0 group-hover:opacity-100 p-1 text-purple-600 hover:bg-purple-50 rounded">
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Role Badge */}
            <div className="flex justify-center mb-4">
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-purple-600 text-white text-xs font-bold rounded-full uppercase tracking-wider shadow-md">
                <Code2 className="w-3.5 h-3.5"/> Developer
              </span>
            </div>

            {/* Rating */}
            {avgRating > 0 && (
              <div className="flex items-center justify-center gap-2 mb-4">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= Math.round(avgRating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-slate-200 text-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-semibold text-slate-600">
                  {avgRating.toFixed(1)} ({totalReviews} reviews)
                </span>
              </div>
            )}

            {/* Hourly Rate (Editable) */}
            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-4 mb-4 border border-emerald-200">
              {editingRate ? (
                <div className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-emerald-600" />
                  <input
                    type="number"
                    value={rateValue}
                    onChange={(e) => setRateValue(e.target.value)}
                    className="flex-1 px-3 py-1 border border-emerald-300 rounded-lg text-lg font-bold"
                  />
                  <span className="text-slate-600 font-semibold">/hr</span>
                  <button onClick={saveRate} className="p-1 text-emerald-600 hover:bg-emerald-200 rounded">
                    <Save className="w-4 h-4" />
                  </button>
                  <button onClick={() => setEditingRate(false)} className="p-1 text-red-600 hover:bg-red-100 rounded">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between group">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-emerald-600" />
                    <span className="text-2xl font-black text-emerald-700">₹{profile.hourlyRate || 0}</span>
                    <span className="text-slate-600 font-semibold">/hr</span>
                  </div>
                  <button onClick={() => setEditingRate(true)} className="opacity-0 group-hover:opacity-100 p-1 text-purple-600 hover:bg-purple-50 rounded">
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="mb-6">
              {editingAvailability ? (
                <div className="space-y-2">
                  <select
                    value={availabilityValue}
                    onChange={(e) => setAvailabilityValue(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option value="Available">Available for work</option>
                    <option value="Busy">Busy</option>
                    <option value="Not Available">Not Available</option>
                  </select>
                  <div className="flex gap-2">
                    <button onClick={saveAvailability} className="flex-1 bg-emerald-600 text-white py-1.5 rounded-lg text-sm font-semibold">
                      Save
                    </button>
                    <button onClick={() => setEditingAvailability(false)} className="flex-1 bg-slate-200 text-slate-700 py-1.5 rounded-lg text-sm font-semibold">
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setEditingAvailability(true)}
                  className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors ${availabilityStyles[profile.availability || 'Available']}`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5"/> {profile.availability || 'Available for work'}
                </button>
              )}
            </div>

            <hr className="my-6 border-slate-200" />

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center p-4 bg-purple-50 rounded-xl border border-purple-100">
                <p className="text-3xl font-black text-purple-600">{profile.totalJobs || 0}</p>
                <p className="text-xs text-slate-500 font-semibold mt-1 uppercase tracking-wider">Jobs Done</p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-xl border border-purple-100">
                <p className="text-3xl font-black text-purple-600">{profile.completionRate || 0}%</p>
                <p className="text-xs text-slate-500 font-semibold mt-1 uppercase tracking-wider">Success Rate</p>
              </div>
            </div>

            <hr className="my-6 border-slate-200" />

            {/* Contact Info */}
            <div className="space-y-3 mb-6">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Contact Information</p>
              
              {profile.email && (
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="truncate break-all">{profile.email}</span>
                </div>
              )}
              
              {profile.phone && (
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{profile.phone}</span>
                </div>
              )}
              
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Member since {memberSince}</span>
              </div>

              {profile.sellerLevel && (
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <Award className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="font-semibold text-purple-600">{profile.sellerLevel}</span>
                </div>
              )}
            </div>

            {/* Social Links */}
            {(profile.portfolioLink || profile.githubId || profile.linkedinUrl) && (
              <>
                <hr className="my-6 border-slate-200" />
                <div className="space-y-2">
                  {profile.portfolioLink && (
                    <a href={profile.portfolioLink} target="_blank" rel="noreferrer"
                      className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-white border-2 border-slate-200 hover:border-purple-300 hover:bg-purple-50 text-slate-700 hover:text-purple-700 text-sm font-semibold rounded-xl transition-all">
                      <Globe className="w-4 h-4" /> Portfolio
                    </a>
                  )}
                  {profile.githubId && (
                    <a href={`https://github.com/${profile.githubId}`} target="_blank" rel="noreferrer"
                      className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition-colors shadow-md">
                      <Github className="w-4 h-4" /> GitHub
                    </a>
                  )}
                  {profile.linkedinUrl && (
                    <a href={profile.linkedinUrl} target="_blank" rel="noreferrer"
                      className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-md">
                      <Linkedin className="w-4 h-4" /> LinkedIn
                    </a>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* ════════════════════ MAIN CONTENT ════════════════════ */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
            
            {/* Tabs Header */}
            <div className="flex border-b border-slate-200 bg-slate-50 overflow-x-auto">
              <button onClick={() => setTabValue(0)}
                className={`py-4 px-6 text-sm font-bold transition-all border-b-2 whitespace-nowrap ${
                  tabValue === 0 
                    ? 'border-purple-600 text-purple-700 bg-white' 
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                }`}>
                Overview
              </button>
              <button onClick={() => setTabValue(1)}
                className={`py-4 px-6 text-sm font-bold transition-all border-b-2 whitespace-nowrap ${
                  tabValue === 1 
                    ? 'border-purple-600 text-purple-700 bg-white' 
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                }`}>
                Skills
              </button>
              <button onClick={() => setTabValue(2)}
                className={`py-4 px-6 text-sm font-bold transition-all border-b-2 whitespace-nowrap ${
                  tabValue === 2 
                    ? 'border-purple-600 text-purple-700 bg-white' 
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                }`}>
                Work History
              </button>
              <button onClick={() => setTabValue(3)}
                className={`py-4 px-6 text-sm font-bold transition-all border-b-2 whitespace-nowrap ${
                  tabValue === 3 
                    ? 'border-purple-600 text-purple-700 bg-white' 
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                }`}>
                Education
              </button>
            </div>

            <div className="p-8">
              
              {/* ════════════════════ OVERVIEW TAB ════════════════════ */}
              {tabValue === 0 && (
                <div className="space-y-6 animate-fade-in">
                  
                  {/* Bio (Editable) */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-bold text-slate-900">Professional Overview</h2>
                      {!editingBio && (
                        <button onClick={() => setEditingBio(true)} className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-purple-600 hover:bg-purple-50 rounded-lg transition-colors">
                          <Edit3 className="w-4 h-4" /> Edit
                        </button>
                      )}
                    </div>
                    
                    {editingBio ? (
                      <div className="space-y-3">
                        <textarea
                          value={bioText}
                          onChange={(e) => setBioText(e.target.value)}
                          rows={6}
                          className="w-full px-4 py-3 border-2 border-purple-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                          placeholder="Describe your experience, expertise, and what makes you unique as a developer..."
                        />
                        <div className="flex gap-3">
                          <button 
                            onClick={saveBio} 
                            disabled={savingBio}
                            className="flex items-center gap-2 px-6 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-semibold rounded-xl transition-colors"
                          >
                            {savingBio ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            {savingBio ? 'Saving...' : 'Save Changes'}
                          </button>
                          <button 
                            onClick={() => { setEditingBio(false); setBioText(profile.bio || ''); }}
                            className="px-6 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-xl transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-slate-600 text-base leading-relaxed whitespace-pre-wrap">
                        {profile?.bio || 'No professional overview added yet. Click Edit to add information about your experience and expertise.'}
                      </p>
                    )}
                  </div>

                  {/* Key Stats */}
                  <div className="mt-8">
                    <h2 className="text-xl font-bold text-slate-900 mb-5">Performance Metrics</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="border border-slate-200 rounded-xl p-5 bg-gradient-to-br from-purple-50 to-white hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
                            <Briefcase className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 font-semibold uppercase">Total Jobs</p>
                            <p className="text-2xl font-black text-slate-900 mt-1">{profile.totalJobs || 0}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="border border-slate-200 rounded-xl p-5 bg-gradient-to-br from-emerald-50 to-white hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl">
                            <Target className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 font-semibold uppercase">Success Rate</p>
                            <p className="text-2xl font-black text-slate-900 mt-1">{profile.completionRate || 0}%</p>
                          </div>
                        </div>
                      </div>

                      <div className="border border-slate-200 rounded-xl p-5 bg-gradient-to-br from-amber-50 to-white hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-amber-100 text-amber-600 rounded-xl">
                            <TrendingUp className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 font-semibold uppercase">Total Earned</p>
                            <p className="text-2xl font-black text-slate-900 mt-1">₹{profile.totalEarnings || 0}</p>
                          </div>
                        </div>
                      </div>

                      <div className="border border-slate-200 rounded-xl p-5 bg-gradient-to-br from-blue-50 to-white hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                            <Clock className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 font-semibold uppercase">Response Time</p>
                            <p className="text-base font-black text-slate-900 mt-1">{profile.responseTime || '1-2 hrs'}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ════════════════════ SKILLS TAB ════════════════════ */}
              {tabValue === 1 && (
                <div className="animate-fade-in">
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="text-xl font-bold text-slate-900">Technical Skills</h2>
                    {!editingSkills && (
                      <button onClick={() => setEditingSkills(true)} className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-purple-600 hover:bg-purple-50 rounded-lg transition-colors">
                        <Edit3 className="w-4 h-4" /> Edit
                      </button>
                    )}
                  </div>

                  {editingSkills ? (
                    <div className="space-y-3">
                      <textarea
                        value={skillsText}
                        onChange={(e) => setSkillsText(e.target.value)}
                        rows={4}
                        className="w-full px-4 py-3 border-2 border-purple-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                        placeholder="Enter skills separated by commas (e.g., React, Node.js, MongoDB, AWS)"
                      />
                      <p className="text-xs text-slate-500">Separate skills with commas</p>
                      <div className="flex gap-3">
                        <button 
                          onClick={saveSkills}
                          className="flex items-center gap-2 px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl transition-colors"
                        >
                          <Save className="w-4 h-4" /> Save Skills
                        </button>
                        <button 
                          onClick={() => { setEditingSkills(false); setSkillsText((profile.skills || []).join(', ')); }}
                          className="px-6 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-xl transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {(profile?.skills || []).length > 0 ? (
                        <div className="flex flex-wrap gap-3">
                          {profile.skills.map((skill, index) => (
                            <span key={index} className="px-5 py-2.5 bg-gradient-to-r from-purple-100 to-purple-200 text-purple-800 text-sm font-bold rounded-lg border-2 border-purple-300 hover:shadow-md transition-all">
                              {skill}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-slate-400 text-center py-12">No skills added yet. Click Edit to add your technical skills.</p>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* ════════════════════ WORK HISTORY TAB ════════════════════ */}
              {tabValue === 2 && (
                <div className="animate-fade-in">
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="text-xl font-bold text-slate-900">Work Experience</h2>
                    <button className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-purple-600 hover:bg-purple-50 rounded-lg transition-colors">
                      <Edit3 className="w-4 h-4" /> Add Experience
                    </button>
                  </div>

                  {(profile?.workHistory || []).length > 0 ? (
                    <div className="space-y-4">
                      {profile.workHistory.map((work, index) => (
                        <div key={index} className="border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow">
                          <div className="flex items-start gap-4">
                            <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
                              <Briefcase className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-bold text-lg text-slate-900">{work.role}</h3>
                              <p className="text-purple-600 font-semibold">{work.company}</p>
                              <p className="text-sm text-slate-500 mt-1">{work.duration}</p>
                              {work.description && (
                                <p className="text-slate-600 mt-3 leading-relaxed">{work.description}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-16 border-2 border-dashed border-slate-200 rounded-xl">
                      <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-400 mb-4">No work experience added yet</p>
                      <button className="px-6 py-2.5 bg-purple-600 text-white font-semibold rounded-xl hover:bg-purple-700 transition-colors">
                        Add Your First Experience
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ════════════════════ EDUCATION TAB ════════════════════ */}
              {tabValue === 3 && (
                <div className="animate-fade-in">
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="text-xl font-bold text-slate-900">Education</h2>
                    <button className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-purple-600 hover:bg-purple-50 rounded-lg transition-colors">
                      <Edit3 className="w-4 h-4" /> Add Education
                    </button>
                  </div>

                  {(profile?.education || []).length > 0 ? (
                    <div className="space-y-4">
                      {profile.education.map((edu, index) => (
                        <div key={index} className="border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow">
                          <div className="flex items-start gap-4">
                            <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                              <GraduationCap className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-bold text-lg text-slate-900">{edu.degree}</h3>
                              <p className="text-blue-600 font-semibold">{edu.institution}</p>
                              <p className="text-sm text-slate-500 mt-1">{edu.field} • {edu.year}</p>
                              {edu.description && (
                                <p className="text-slate-600 mt-3 leading-relaxed">{edu.description}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-16 border-2 border-dashed border-slate-200 rounded-xl">
                      <GraduationCap className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-400 mb-4">No education details added yet</p>
                      <button className="px-6 py-2.5 bg-purple-600 text-white font-semibold rounded-xl hover:bg-purple-700 transition-colors">
                        Add Your Education
                      </button>
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
