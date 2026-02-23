import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { projectsApi, walletApi } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { DollarSign, Tag, ChevronLeft, Loader2, CheckCircle, Code2, User, Download, Wrench, MessageSquare, Globe, Github } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import Swal from 'sweetalert2';

export default function ProjectDetails() {
  const { projectId } = useParams();
  const navigate      = useNavigate();
  const { user }      = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [purchased, setPurchased]   = useState(false);

  useEffect(() => {
    projectsApi.getById(projectId).then(r=>setProject(r.data)).catch(console.error).finally(()=>setLoading(false));
  }, [projectId]);

  const purchase = async () => {
    setPurchasing(true);
    try {
      const res = await walletApi.purchaseProject(projectId);
      const purchaseId = res.data?.purchase?._id;
      const role = user?.role || 'CLIENT';
      Swal.fire({
        icon: 'success',
        title: 'Purchase Successful!',
        html: project?.type === 'CUSTOMIZABLE'
          ? 'A task has been created and the developer has been assigned. You can now chat and track progress.'
          : 'Payment is held securely. The admin will deliver your project shortly.',
        confirmButtonColor: '#4f46e5',
        confirmButtonText: 'View My Order',
      }).then(() => {
        if (purchaseId) {
          const base = role === 'DEVELOPER' ? '/developer/purchases' : '/client/purchases';
          navigate(`${base}/${purchaseId}`);
        } else {
          navigate('/marketplace');
        }
      });
    } catch (e) {
      Swal.fire({
        icon: 'error',
        title: 'Purchase Failed',
        text: e.message || 'An error occurred during purchase.',
        confirmButtonColor: '#4f46e5',
      });
    }
    setPurchasing(false);
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
        <Skeleton className="h-5 w-40" />
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-soft space-y-6">
          <div className="space-y-3">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/4" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
          <div className="flex gap-2 pt-4">
            <Skeleton className="h-8 w-20 rounded-full" />
            <Skeleton className="h-8 w-24 rounded-full" />
            <Skeleton className="h-8 w-20 rounded-full" />
          </div>
          <div className="border-t border-slate-100 pt-6 mt-6 flex justify-between items-center">
            <div className="space-y-2">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-8 w-32" />
            </div>
            <Skeleton className="h-12 w-40 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!project) return (
    <div className="max-w-3xl mx-auto text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-soft">
      <Code2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
      <h2 className="text-xl font-bold text-slate-800 mb-2">Project Not Found</h2>
      <p className="text-slate-500 mb-6">The project you are looking for does not exist or has been removed.</p>
      <button onClick={() => navigate('/marketplace')} className="px-6 py-2.5 bg-indigo-50 text-indigo-600 font-medium rounded-xl hover:bg-indigo-100 transition-colors">
        Back to Marketplace
      </button>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <button onClick={() => navigate('/marketplace')} className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors group">
        <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform"/>Back to Marketplace
      </button>
      
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-soft space-y-6">
        <div className="flex justify-between items-start gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">{project.title}</h1>
            {project.developerId && (
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <User className="w-4 h-4" />
                <span>By <span className="font-medium text-slate-700">{project.developerId.name || 'Developer'}</span></span>
              </div>
            )}
          </div>
          <div className="flex gap-2 flex-wrap justify-end">
            {project.category && (
              <span className="px-3 py-1 bg-purple-50 text-purple-700 text-xs font-bold uppercase tracking-wider rounded-lg border border-purple-100">
                {project.category}
              </span>
            )}
            <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-lg border flex items-center gap-1 ${
              project.type === 'CUSTOMIZABLE'
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}>
              {project.type === 'CUSTOMIZABLE' ? <Wrench className="w-3 h-3"/> : <Download className="w-3 h-3"/>}
              {project.type === 'CUSTOMIZABLE' ? 'Customizable' : 'Ready-Made'}
            </span>
          </div>
        </div>

        <div className="prose prose-slate max-w-none">
          <p className="text-slate-600 leading-relaxed text-lg">{project.description}</p>
        </div>

        {project.techStack?.length > 0 && (
          <div className="pt-4">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Technologies Used</h3>
            <div className="flex gap-2 flex-wrap">
              {project.techStack.map(s => (
                <span key={s} className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-slate-100 transition-colors cursor-default">
                  <Tag className="w-3.5 h-3.5 text-slate-400"/>{s}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Public preview links */}
        {(project.demoLink || project.githubLink) && (
          <div className="flex flex-wrap gap-3 pt-2">
            {project.demoLink && (
              <a href={project.demoLink} target="_blank" rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors">
                <Globe className="w-4 h-4 text-indigo-500"/> Live Demo
              </a>
            )}
            {project.githubLink && (
              <a href={project.githubLink} target="_blank" rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors">
                <Github className="w-4 h-4"/> View Code
              </a>
            )}
          </div>
        )}

        <div className="border-t border-slate-100 pt-6 mt-8">
          {/* What you get */}
          <div className="mb-5 p-4 bg-slate-50 rounded-xl border border-slate-200">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">What you get</p>
            {project.type === 'CUSTOMIZABLE' ? (
              <ul className="space-y-1.5 text-sm text-slate-700">
                <li className="flex items-center gap-2"><MessageSquare className="w-4 h-4 text-indigo-500"/> Direct chat with developer</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500"/> Custom modifications to the project</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500"/> Payment released only after you approve</li>
              </ul>
            ) : (
              <ul className="space-y-1.5 text-sm text-slate-700">
                <li className="flex items-center gap-2"><Download className="w-4 h-4 text-emerald-500"/> ZIP download / GitHub repository access</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500"/> Full source code &amp; documentation</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500"/> Payment held until delivery confirmed</li>
              </ul>
            )}
          </div>
          <div className="flex items-center justify-between bg-white p-6 rounded-xl border border-slate-100">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Project Price</p>
              <p className="text-4xl font-extrabold text-emerald-600 flex items-center tracking-tight">
                ₹{project.price?.toLocaleString() ?? project.amount?.toLocaleString()}
              </p>
            </div>
            {purchased ? (
              <div className="flex items-center gap-2 px-6 py-3 bg-emerald-50 text-emerald-700 font-bold rounded-xl border border-emerald-200">
                <CheckCircle className="w-5 h-5"/>Purchased Successfully
              </div>
            ) : (
              <button onClick={purchase} disabled={purchasing}
                className="flex items-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed transform hover:-translate-y-0.5">
                {purchasing ? (
                  <><Loader2 className="w-5 h-5 animate-spin"/> Processing...</>
                ) : (
                  <><DollarSign className="w-5 h-5"/> Buy Now</>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
