import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usersApi, reviewsApi, projectsApi } from '../../lib/api';
import {
  UserCircle, Loader2, Mail, Phone, User, Star,
  Github, Globe, Briefcase, Code2, CheckCircle2, Shield,
  Award, Calendar, MessageSquare, MapPin, ExternalLink, DollarSign, Linkedin
} from 'lucide-react';
import { ReviewStars } from '../../components/ui/ReviewStars';

export default function PublicDeveloperProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [developer, setDeveloper] = useState(null);
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [ratingData, setRatingData] = useState(null);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    
    Promise.all([
      usersApi.getById(id),
      reviewsApi.getDevRating(id),
      reviewsApi.getByDev(id),
      projectsApi.getAll({ developer: id })
    ]).then(([profileRes, rRes, rvRes, projRes]) => {
      const userData = profileRes?.user;
      if (userData?.role !== 'developer') {
        navigate('/');
        return;
      }
      
      setDeveloper(userData);
      setProfile(profileRes?.profile || {});
      setRatingData(rRes?.data || null);
      setReviews(rvRes?.data || []);
      setProjects(projRes?.data?.projects || []);
    }).catch((err) => {
      console.error('Error fetching developer:', err);
    }).finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <Loader2 className="w-12 h-12 animate-spin text-purple-600" />
      </div>
    );
  }

  if (!developer) {
    return (
      <div className="max-w-7xl mx-auto mt-8 px-4">
        <div className="bg-red-50 text-red-600 p-6 rounded-xl border border-red-200 text-center">
          <p className="font-semibold">Developer not found</p>
        </div>
      </div>
    );
  }

  const avgRating = ratingData ? Number(ratingData.averageRating || 0) : 0;
  const memberSince = developer?.createdAt
    ? new Date(developer.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'N/A';

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* ════════════════════ LEFT SIDEBAR ════════════════════ */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg sticky top-8">
            
            {/* Avatar */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="w-32 h-32 rounded-2xl ring-4 ring-purple-100 bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center overflow-hidden shadow-xl">
                  {developer.profilePicture
                    ? <img src={developer.profilePicture} alt={developer.name} className="w-full h-full object-cover" />
                    : <span className="text-5xl font-black text-purple-700">{developer.name?.[0]?.toUpperCase()}</span>
                  }
                </div>
              </div>
            </div>
            
            {/* Name */}
            <h1 className="text-2xl font-black text-slate-900 text-center mb-3">{developer.name}</h1>
            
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
                <span className="text-sm font-semibold text-slate-600">({avgRating.toFixed(1)})</span>
              </div>
            )}

            {/* Availability Badge */}
            <div className="flex justify-center mb-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5"/> Available for work
              </span>
            </div>

            <hr className="my-6 border-slate-200" />

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center p-4 bg-purple-50 rounded-xl border border-purple-100">
                <p className="text-3xl font-black text-purple-600">{projects.length}</p>
                <p className="text-xs text-slate-500 font-semibold mt-1 uppercase tracking-wider">Projects</p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-xl border border-purple-100">
                <p className="text-3xl font-black text-purple-600">{profile?.experience || '0'}</p>
                <p className="text-xs text-slate-500 font-semibold mt-1 uppercase tracking-wider">Experience</p>
              </div>
            </div>

            <hr className="my-6 border-slate-200" />

            {/* Contact Info */}
            <div className="space-y-3 mb-6">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Contact Information</p>
              
              {developer.email && (
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="truncate break-all">{developer.email}</span>
                </div>
              )}
              
              {developer.phone && (
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{developer.phone}</span>
                </div>
              )}
              
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Joined {memberSince}</span>
              </div>
            </div>

            {/* Social Links */}
            {(profile?.portfolioLink || profile?.githubId) && (
              <>
                <hr className="my-6 border-slate-200" />
                <div className="space-y-2 mb-6">
                  {profile?.portfolioLink && (
                    <a href={profile.portfolioLink} target="_blank" rel="noreferrer"
                      className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-white border-2 border-slate-200 hover:border-purple-300 hover:bg-purple-50 text-slate-700 hover:text-purple-700 text-sm font-semibold rounded-xl transition-all">
                      <Globe className="w-4 h-4" /> Portfolio Website
                    </a>
                  )}
                  {profile?.githubId && (
                    <a href={`https://github.com/${profile.githubId}`} target="_blank" rel="noreferrer"
                      className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition-colors shadow-md">
                      <Github className="w-4 h-4" /> GitHub Profile
                    </a>
                  )}
                </div>
              </>
            )}

            <hr className="my-6 border-slate-200" />

            {/* Send Message Button */}
            <button 
              onClick={() => navigate(`/client/messages?to=${developer._id}`)}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold rounded-xl transition-all shadow-lg hover:shadow-xl">
              <MessageSquare className="w-4 h-4" /> Send Message
            </button>
          </div>
        </div>

        {/* ════════════════════ MAIN CONTENT ════════════════════ */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
            
            {/* Tabs Header */}
            <div className="flex border-b border-slate-200 bg-slate-50">
              <button onClick={() => setTabValue(0)}
                className={`flex-1 py-4 px-6 text-sm font-bold transition-all border-b-2 ${
                  tabValue === 0 
                    ? 'border-purple-600 text-purple-700 bg-white' 
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                }`}>
                About
              </button>
              <button onClick={() => setTabValue(1)}
                className={`flex-1 py-4 px-6 text-sm font-bold transition-all border-b-2 ${
                  tabValue === 1 
                    ? 'border-purple-600 text-purple-700 bg-white' 
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                }`}>
                Skills
              </button>
              {projects.length > 0 && (
                <button onClick={() => setTabValue(2)}
                  className={`flex-1 py-4 px-6 text-sm font-bold transition-all border-b-2 ${
                    tabValue === 2 
                      ? 'border-purple-600 text-purple-700 bg-white' 
                      : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                  }`}>
                  Portfolio ({projects.length})
                </button>
              )}
            </div>

            <div className="p-8">
              
              {/* ════════════════════ ABOUT TAB ════════════════════ */}
              {tabValue === 0 && (
                <div className="space-y-6 animate-fade-in">
                  
                  {/* About Me */}
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 mb-4">About Me</h2>
                    <p className="text-slate-600 text-base leading-relaxed whitespace-pre-wrap">
                      {profile?.bio || 'No bio available'}
                    </p>
                  </div>

                  {/* Experience */}
                  {profile?.experience && (
                    <div className="mt-8">
                      <h2 className="text-xl font-bold text-slate-900 mb-4">Experience</h2>
                      <p className="text-slate-600 text-base leading-relaxed">
                        {profile.experience}
                      </p>
                    </div>
                  )}

                  {/* Stats Cards */}
                  <div className="mt-8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="border border-slate-200 rounded-xl p-5 bg-gradient-to-br from-purple-50 to-white hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
                            <Briefcase className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Projects Completed</p>
                            <p className="text-2xl font-black text-slate-900 mt-1">{projects.length}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="border border-slate-200 rounded-xl p-5 bg-gradient-to-br from-emerald-50 to-white hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl">
                            <Star className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Average Rating</p>
                            <p className="text-2xl font-black text-slate-900 mt-1">{avgRating > 0 ? avgRating.toFixed(1) : 'N/A'}</p>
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
                  
                  {/* Technical Skills */}
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 mb-5">Technical Skills</h2>
                    {(profile?.skills || []).length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.skills.map((skill, index) => (
                          <span key={index} className="px-4 py-2 bg-purple-100 text-purple-700 text-sm font-bold rounded-lg border-2 border-purple-200 hover:bg-purple-200 transition-colors">
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-400 text-sm">No skills listed</p>
                    )}
                  </div>

                </div>
              )}

              {/* ════════════════════ PORTFOLIO TAB ════════════════════ */}
              {tabValue === 2 && (
                <div className="animate-fade-in">
                  <h2 className="text-xl font-bold text-slate-900 mb-6">Portfolio Projects</h2>
                  
                  {projects.length === 0 ? (
                    <p className="text-slate-400 text-center py-12">No projects yet</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {projects.map((project) => (
                        <div 
                          key={project._id}
                          onClick={() => navigate(`/marketplace/project/${project._id}`)}
                          className="group cursor-pointer bg-white border-2 border-slate-200 rounded-2xl overflow-hidden hover:border-purple-300 hover:shadow-xl transition-all duration-300"
                        >
                          {/* Project Image */}
                          <div className="h-48 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center overflow-hidden relative">
                            {project.images && project.images[0] ? (
                              <img 
                                src={project.images[0]} 
                                alt={project.title} 
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                              />
                            ) : (
                              <Briefcase className="w-12 h-12 text-slate-300" />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                              <span className="text-white text-sm font-bold flex items-center gap-2">
                                View Project <ExternalLink className="w-4 h-4" />
                              </span>
                            </div>
                          </div>

                          {/* Project Details */}
                          <div className="p-5">
                            <h3 className="font-bold text-lg text-slate-900 mb-2 group-hover:text-purple-600 transition-colors line-clamp-1">
                              {project.title}
                            </h3>
                            <p className="text-sm text-slate-500 line-clamp-2 mb-4 min-h-[40px]">
                              {project.description}
                            </p>
                            
                            {/* Technologies */}
                            <div className="flex flex-wrap gap-1.5 mb-3">
                              {project.skillsRequired?.slice(0, 3).map((tech, idx) => (
                                <span key={idx} className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-md">
                                  {tech}
                                </span>
                              ))}
                              {project.skillsRequired?.length > 3 && (
                                <span className="px-2 py-1 bg-slate-50 text-slate-500 text-xs font-semibold rounded-md border border-slate-200">
                                  +{project.skillsRequired.length - 3} more
                                </span>
                              )}
                            </div>

                            {/* Price */}
                            {project.price && (
                              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-100">
                                <DollarSign className="w-4 h-4 text-emerald-600" />
                                <span className="text-lg font-black text-emerald-600">₹{project.price}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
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
