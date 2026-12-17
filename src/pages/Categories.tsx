import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Palette, MapPin, GraduationCap, Globe, ArrowRight, ShieldAlert } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { JobCategory } from '@/lib/types';
import { Spinner } from '@/components/ui/Feedback';

interface JobService {
  id: string;
  category_id: string;
  name: string;
  min_age: number;
}

const ICONS: Record<string, typeof Palette> = {
  Palette,
  MapPin,
  GraduationCap,
  Globe,
};

const IMAGES: Record<string, string> = {
  creative:
    'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg?auto=compress&cs=tinysrgb&w=800',
  local:
    'https://images.pexels.com/photos/2263436/pexels-photo-2263436.jpeg?auto=compress&cs=tinysrgb&w=800',
  educational:
    'https://images.pexels.com/photos/4145153/pexels-photo-4145153.jpeg?auto=compress&cs=tinysrgb&w=800',
  remote:
    'https://images.pexels.com/photos/4050315/pexels-photo-4050315.jpeg?auto=compress&cs=tinysrgb&w=800',
};

export default function Categories() {
  const [categories, setCategories] = useState<JobCategory[]>([]);
  const [services, setServices] = useState<JobService[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [{ data: cats }, { data: svcs }] = await Promise.all([
        supabase.from('job_categories').select('*').order('name'),
        supabase.from('job_services').select('id, category_id, name, min_age').order('name'),
      ]);
      setCategories((cats as JobCategory[]) ?? []);
      setServices((svcs as JobService[]) ?? []);
      setLoading(false);
    })();
  }, []);

  if (loading) return <Spinner label="Loading categories..." />;

  const servicesByCategory: Record<string, JobService[]> = {};
  for (const s of services) {
    (servicesByCategory[s.category_id] ??= []).push(s);
  }

  return (
    <div className="container-app py-10">
      <h1 className="section-title">Job Categories</h1>
      <p className="mt-1 max-w-2xl text-navy-500">
        Every job on EarnNox belongs to one of these categories. Local jobs carry clear age eligibility
        and safety rules — minors are only offered age-appropriate remote creative and educational work.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {categories.map((c) => {
          const Icon = ICONS[c.icon ?? 'Globe'] ?? Globe;
          return (
            <Link
              key={c.id}
              to={`/jobs?category=${c.slug}`}
              className="card-hover group overflow-hidden"
            >
              <div className="relative h-40 overflow-hidden">
                <img
                  src={IMAGES[c.slug]}
                  alt={c.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 to-transparent" />
                <div className="absolute bottom-3 left-4 flex items-center gap-2.5">
                  <div className="rounded-xl bg-white/95 p-2">
                    <Icon className="h-5 w-5 text-brand-600" />
                  </div>
                  <h2 className="font-display text-lg font-bold text-white">{c.name}</h2>
                </div>
              </div>
              <div className="p-5">
                <p className="text-sm text-navy-500">{c.description}</p>
                {c.slug === 'local' && (
                  <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-warning-50 px-3 py-2 text-xs font-medium text-warning-700">
                    <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    Age 18+ only, or guardian-approved supervised activities. Never attend unsupervised meetings with strangers.
                  </p>
                )}
                {servicesByCategory[c.id]?.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-navy-400">
                      {servicesByCategory[c.id].length} services
                    </p>
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {servicesByCategory[c.id].map((s) => (
                        <li
                          key={s.id}
                          className={`badge ${s.min_age >= 18 ? 'bg-warning-50 text-warning-700' : 'bg-navy-50 text-navy-600'}`}
                          title={s.min_age >= 18 ? 'Age 18+ only' : 'Open to verified students'}
                        >
                          {s.name}{s.min_age >= 18 ? ' · 18+' : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
                  Browse {c.name} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
