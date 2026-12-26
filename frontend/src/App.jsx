import React, { useEffect, useMemo, useState } from 'react';
const API = `${(import.meta.env.VITE_API_URL || '').replace(/\/$/, '')}/api`;
function App() {
  const [jobs,setJobs]=useState([]), [q,setQ]=useState(''), [user,setUser]=useState(null), [token,setToken]=useState(localStorage.getItem('jb_token')||'');
  const [modal,setModal]=useState(''), [notice,setNotice]=useState(''), [applications,setApplications]=useState([]);
  const [recruiterJobs,setRecruiterJobs]=useState([]), [selectedJob,setSelectedJob]=useState(null);
  const [locationFilter,setLocationFilter]=useState(''), [typeFilter,setTypeFilter]=useState('All types');
  const [sortOrder,setSortOrder]=useState('newest');
  const [savedIds,setSavedIds]=useState(()=>{try{return JSON.parse(localStorage.getItem('jb_saved_jobs')||'[]')}catch{return []}});
  const [showSavedOnly,setShowSavedOnly]=useState(false);
  const [profile,setProfile]=useState({name:'',headline:'',location:'',skills:''});
  const [editingJob,setEditingJob]=useState(null);
  const [busy,setBusy]=useState(false);
  const filteredJobs=useMemo(()=>jobs.filter(j=>(!locationFilter||String(j.location||'').toLowerCase().includes(locationFilter.toLowerCase()))&&(typeFilter==='All types'||j.type===typeFilter)&&(!showSavedOnly||savedIds.includes(j._id))).sort((a,b)=>sortOrder==='oldest'?new Date(a.createdAt)-new Date(b.createdAt):new Date(b.createdAt)-new Date(a.createdAt)),[jobs,locationFilter,typeFilter,sortOrder,showSavedOnly,savedIds]);
  function toggleSaved(id){setSavedIds(prev=>{const next=prev.includes(id)?prev.filter(x=>x!==id):[...prev,id];localStorage.setItem('jb_saved_jobs',JSON.stringify(next));return next;});}
  const [form,setForm]=useState({name:'',email:'',password:'',role:'candidate'});
  const [jobForm,setJobForm]=useState({title:'',company:'',location:'',type:'Full-time',salary:'',description:'',skills:''});
  const headers=useMemo(()=>({'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})}),[token]);
  async function api(path,opts={}) {
    const r=await fetch(API+path,{...opts,headers:{...headers,...opts.headers}});
    const data=await r.json().catch(()=>({}));
    if(!r.ok) throw new Error(data.message||'Request failed');
    return data;
  }
  async function loadJobs(search=q) { try { const d=await api('/jobs?q='+encodeURIComponent(search)); setJobs(d.jobs||[]); } catch(e){setNotice(e.message);} }
  async function loadMe() { if(!token)return; try { const d=await api('/auth/me'); setUser(d.user); } catch { logout(); } }
  useEffect(()=>{loadJobs('');},[]);
  useEffect(()=>{if(token)loadMe();},[token]);
  function logout(){localStorage.removeItem('jb_token');setToken('');setUser(null);setApplications([]);setNotice('Signed out');}
  async function submitAuth(e) {
    e.preventDefault();
    try {
      const path=modal==='register'?'/auth/register':'/auth/login';
      const d=await api(path,{method:'POST',body:JSON.stringify(form)});
      localStorage.setItem('jb_token',d.token);setToken(d.token);setUser(d.user);setModal('');setNotice(`Welcome, ${d.user.name}`);
    } catch(e){setNotice(e.message);}
  }
  async function apply(id) {
    if(!user){setModal('login');return;}
    try{await api(`/jobs/${id}/apply`,{method:'POST',body:JSON.stringify({coverLetter:''})});setNotice('Application submitted successfully');}
    catch(e){setNotice(e.message);}
  }
  async function createJob(e) {
    e.preventDefault();
    try{await api('/jobs',{method:'POST',body:JSON.stringify({...jobForm,skills:jobForm.skills.split(',').map(x=>x.trim()).filter(Boolean)})});setNotice('Job published');setJobForm({title:'',company:'',location:'',type:'Full-time',salary:'',description:'',skills:''});setModal('');loadJobs('');}
    catch(e){setNotice(e.message);}
  }
  async function showRecruiterJobs() {
    try { const d=await api('/jobs/mine'); setRecruiterJobs(d.jobs||[]); setModal('recruiterJobs'); }
    catch(e) { setNotice(e.message); }
  }
  async function viewApplicants(job) {
    try { const d=await api(`/recruiter/jobs/${job._id}/applications`); setSelectedJob(job); setApplications(d.applications||[]); setModal('recruiterApplicants'); }
    catch(e) { setNotice(e.message); }
  }
  async function updateStatus(applicationId,status) {
    try { await api(`/applications/${applicationId}/status`,{method:'PATCH',body:JSON.stringify({status})}); if(selectedJob) viewApplicants(selectedJob); setNotice('Applicant status updated'); }
    catch(e) { setNotice(e.message); }
  }
  async function openProfile() { try { const d=await api('/users/me'); const u=d.user||{}; setProfile({name:u.name||'',headline:u.headline||'',location:u.location||'',skills:(u.skills||[]).join(', ')}); setModal('profile'); } catch(e) { setNotice(e.message); } }
  async function saveProfile(e) { e.preventDefault(); try { const d=await api('/users/me',{method:'PUT',body:JSON.stringify({...profile,skills:profile.skills.split(',').map(x=>x.trim()).filter(Boolean)})}); setUser(d.user); setModal(''); setNotice('Profile updated successfully'); } catch(e) { setNotice(e.message); } }
  async function saveJob(e) { e.preventDefault(); try { await api(`/jobs/${editingJob._id}`,{method:'PUT',body:JSON.stringify({...jobForm,skills:jobForm.skills.split(',').map(x=>x.trim()).filter(Boolean)})}); setModal(''); setEditingJob(null); setNotice('Job updated successfully'); await loadJobs(''); const mine=await api('/jobs/mine'); setRecruiterJobs(mine.jobs||[]); } catch(e) { setNotice(e.message); } }
  async function changeJobStatus(job,status) { try { await api(`/jobs/${job._id}`,{method:'PUT',body:JSON.stringify({status})}); setNotice(status==='closed'?'Job closed':'Job republished'); await loadJobs(''); const mine=await api('/jobs/mine'); setRecruiterJobs(mine.jobs||[]); } catch(e) { setNotice(e.message); } }
  async function deleteJob(job) { if(!window.confirm(`Delete “${job.title}” and its applications?`)) return; try { await api(`/jobs/${job._id}`,{method:'DELETE'}); setNotice('Job deleted'); await loadJobs(''); const mine=await api('/jobs/mine'); setRecruiterJobs(mine.jobs||[]); } catch(e) { setNotice(e.message); } }
  async function showApplications() {
    try {
      const mine=await api('/applications/mine');setApplications(mine.applications||[]);setModal('applications');
    } catch(e) {
      setNotice(e.message);
    }
  }
  return <div className="app">
    <header className="top"><a className="brand" href="#"><span className="logo">J</span> JobBridge</a><nav><a href="#jobs">Find jobs</a><a href="#how">How it works</a></nav><div className="actions">
      {user?<><span className="hello">Hi, {user.name.split(' ')[0]}</span>{user.role==='recruiter'&&<><button className="ghost small" onClick={showRecruiterJobs}>My jobs</button><button className="primary small" onClick={()=>setModal('post')}>Post a job</button></>}{user.role==='candidate'&&<><button className="ghost small" onClick={openProfile}>My profile</button><button className="ghost small" onClick={showApplications}>My applications</button></>}<button className="ghost small" onClick={logout}>Sign out</button></>:<><button className="ghost small" onClick={()=>setModal('login')}>Log in</button><button className="primary small" onClick={()=>{setForm({...form,role:'candidate'});setModal('register')}}>Sign up</button></>}
    </div></header>
    <main>
      <section className="hero"><div className="hero-copy"><div className="eyebrow"><span></span> YOUR NEXT CHAPTER STARTS HERE</div><h1>Find work that<br/><em>moves you forward.</em></h1><p>Discover opportunities from teams building the future. Your next role is closer than you think.</p><div className="search"><span>⌕</span><input value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&loadJobs()} placeholder="Job title, skill, or company"/><button className="primary" onClick={()=>loadJobs()}>Search jobs</button></div><div className="hero-meta"><span>✦ Curated opportunities</span><span>◈ Candidate-first experience</span></div><div className="quick-searches"><span>Popular:</span>{["DevOps","Software Engineer","Data Analyst","Internship"].map(term=><button key={term} onClick={()=>{setQ(term);loadJobs(term)}}>{term}</button>)}</div></div><div className="hero-art"><div className="orbit orbit1"></div><div className="orbit orbit2"></div><div className="float-card fc1"><span className="mini-icon purple">✳</span><div><b>Product Designer</b><small>Remote · Full-time</small></div><strong>New</strong></div><div className="float-card fc2"><span className="mini-icon green">↗</span><div><b>Application sent</b><small>Your next step starts now</small></div><strong>✓</strong></div><div className="art-center"><div className="art-star">✦</div><div className="art-line"></div><div className="art-dot"></div></div></div></section>
      <section className="stats"><div><b>Explore</b><span>Roles across industries</span></div><div><b>Connect</b><span>With growing teams</span></div><div><b>Grow</b><span>Into your next chapter</span></div></section>
      <section className="jobs-section" id="jobs"><div className="section-head"><div><div className="eyebrow">OPPORTUNITIES AWAIT</div><h2>Explore open roles</h2><p>Find a position that matches your ambition.</p></div><button className="text-btn" onClick={()=>loadJobs('')}>View all roles ↗</button></div>
        <div className="filter-bar"><input aria-label="Filter by location" placeholder="Filter by city or location" value={locationFilter} onChange={e=>setLocationFilter(e.target.value)}/><select aria-label="Filter by job type" value={typeFilter} onChange={e=>setTypeFilter(e.target.value)}>{['All types','Full-time','Part-time','Contract','Internship','Remote'].map(x=><option key={x}>{x}</option>)}</select><select aria-label="Sort jobs" value={sortOrder} onChange={e=>setSortOrder(e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select><button className={showSavedOnly?"saved-toggle active":"saved-toggle"} onClick={()=>setShowSavedOnly(v=>!v)}>♡ Saved jobs</button><span>{filteredJobs.length} opportunities</span></div><div className="job-grid">{filteredJobs.length?filteredJobs.map(j=><article className="job-card" key={j._id}><div className="job-top"><div className="company-icon">{(j.company||'C')[0].toUpperCase()}</div><div className="job-card-actions"><span className="tag">{j.type}</span><button className={savedIds.includes(j._id)?"bookmark saved":"bookmark"} aria-label="Save job" title="Save job" onClick={()=>toggleSaved(j._id)}>{savedIds.includes(j._id)?"♥":"♡"}</button></div></div><h3>{j.title}</h3><p className="company">{j.company}</p><div className="job-meta"><span>⌖ {j.location}</span><span>◷ {new Date(j.createdAt).toLocaleDateString()}</span></div><p className="salary">{j.salary||'Salary not disclosed'}</p><div className="card-bottom"><span>{(j.skills||[]).slice(0,3).join(' · ')}</span><button onClick={()=>{setSelectedJob(j);setModal('jobDetails')}}>View details ↗</button></div></article>):<div className="empty"><div>✧</div><h3>No matching roles yet</h3><p>Try another search, or sign in as a recruiter to publish the first opportunity.</p></div>}</div>
      </section>
      <section className="how" id="how"><div className="eyebrow">A SIMPLE WAY FORWARD</div><h2>Your next opportunity,<br/><em>in three steps.</em></h2><div className="steps"><div><span>01</span><h3>Create your profile</h3><p>Tell employers what you do best and what you're looking for.</p></div><div><span>02</span><h3>Discover your fit</h3><p>Search roles that align with your skills, goals and interests.</p></div><div><span>03</span><h3>Make your move</h3><p>Apply directly and keep your search moving forward.</p></div></div></section>
      <section className="cta"><div><div className="eyebrow">FOR GROWING TEAMS</div><h2>Meet the people<br/>who move you forward.</h2><p>Build your team with JobBridge. Publish a role and connect with candidates.</p></div><button className="light-btn" onClick={()=>{setForm({...form,role:'recruiter'});setModal('register')}}>I'm hiring ↗</button></section>
    </main>
    <footer><a className="brand" href="#"><span className="logo">J</span> JobBridge</a><span>Built to connect ambition with opportunity.</span><span>© {new Date().getFullYear()} JobBridge</span></footer>
    {notice&&<div className="toast" onClick={()=>setNotice('')}>{notice} <b>×</b></div>}
    {modal&&<div className="overlay" onClick={()=>setModal('')}><div className="dialog" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setModal('')}>×</button>
      {['login','register'].includes(modal)&&<><div className="eyebrow">WELCOME TO JOBBRIDGE</div><h2>{modal==='login'?'Welcome back':'Create your account'}</h2><p className="muted">Your next chapter starts with one step.</p><form onSubmit={submitAuth}>{modal==='register'&&<input required placeholder="Full name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>}<input required type="email" placeholder="Email address" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><input required minLength="8" type="password" placeholder="Password (at least 8 characters)" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>{modal==='register'&&<select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option value="candidate">I'm looking for a job</option><option value="recruiter">I'm hiring</option></select>}<button className="primary full">{modal==='login'?'Log in':'Create account'}</button></form><p className="switch">{modal==='login'?"New to JobBridge?":"Already have an account?"} <button onClick={()=>setModal(modal==='login'?'register':'login')}>{modal==='login'?'Sign up':'Log in'}</button></p></>}
      {modal==='jobDetails'&&selectedJob&&<><div className="eyebrow">JOB DETAILS</div><h2>{selectedJob.title}</h2><p className="company">{selectedJob.company} · {selectedJob.location}</p><p className="salary">{selectedJob.salary||'Salary not disclosed'} · {selectedJob.type}</p><p className="muted">Skills: {(selectedJob.skills||[]).join(', ')||'Not specified'}</p><div className="job-description">{selectedJob.description}</div><button className="primary full" onClick={()=>apply(selectedJob._id)}>Apply for this job</button></>}
      {modal==='profile'&&<><div className="eyebrow">CANDIDATE WORKSPACE</div><h2>Your professional profile</h2><p className="muted">Help employers understand your strengths and what you are looking for.</p><form onSubmit={saveProfile}><input required maxLength="80" placeholder="Full name" value={profile.name} onChange={e=>setProfile({...profile,name:e.target.value})}/><input maxLength="120" placeholder="Professional headline (e.g. DevOps Engineer | AWS | Docker)" value={profile.headline} onChange={e=>setProfile({...profile,headline:e.target.value})}/><input placeholder="Preferred location" value={profile.location} onChange={e=>setProfile({...profile,location:e.target.value})}/><textarea placeholder="Skills separated by commas" value={profile.skills} onChange={e=>setProfile({...profile,skills:e.target.value})}/><button className="primary full">Save profile</button></form></>}
      {modal==='editJob'&&<><div className="eyebrow">RECRUITER WORKSPACE</div><h2>Edit job posting</h2><form onSubmit={saveJob}><input required placeholder="Job title" value={jobForm.title} onChange={e=>setJobForm({...jobForm,title:e.target.value})}/><input required placeholder="Company" value={jobForm.company} onChange={e=>setJobForm({...jobForm,company:e.target.value})}/><input required placeholder="Location" value={jobForm.location} onChange={e=>setJobForm({...jobForm,location:e.target.value})}/><select value={jobForm.type} onChange={e=>setJobForm({...jobForm,type:e.target.value})}>{['Full-time','Part-time','Contract','Internship','Remote'].map(x=><option key={x}>{x}</option>)}</select><input placeholder="Salary range" value={jobForm.salary} onChange={e=>setJobForm({...jobForm,salary:e.target.value})}/><input placeholder="Skills separated by commas" value={jobForm.skills} onChange={e=>setJobForm({...jobForm,skills:e.target.value})}/><textarea required placeholder="Role description" value={jobForm.description} onChange={e=>setJobForm({...jobForm,description:e.target.value})}/><button className="primary full">Save changes</button></form></>}
      {modal==='post'&&<><div className="eyebrow">GROW YOUR TEAM</div><h2>Publish a job</h2><form onSubmit={createJob}><input required placeholder="Job title" value={jobForm.title} onChange={e=>setJobForm({...jobForm,title:e.target.value})}/><input required placeholder="Company" value={jobForm.company} onChange={e=>setJobForm({...jobForm,company:e.target.value})}/><input required placeholder="Location" value={jobForm.location} onChange={e=>setJobForm({...jobForm,location:e.target.value})}/><select value={jobForm.type} onChange={e=>setJobForm({...jobForm,type:e.target.value})}>{['Full-time','Part-time','Contract','Internship','Remote'].map(x=><option key={x}>{x}</option>)}</select><input placeholder="Salary range" value={jobForm.salary} onChange={e=>setJobForm({...jobForm,salary:e.target.value})}/><input placeholder="Skills separated by commas" value={jobForm.skills} onChange={e=>setJobForm({...jobForm,skills:e.target.value})}/><textarea required placeholder="Role description" value={jobForm.description} onChange={e=>setJobForm({...jobForm,description:e.target.value})}/><button className="primary full">Publish role</button></form></>}
      {modal==='recruiterJobs'&&<><div className="eyebrow">RECRUITER WORKSPACE</div><h2>My job postings</h2>{recruiterJobs.length?recruiterJobs.map(j=><div className="application recruiter-job-row" key={j._id}><b>{j.title}</b><span>{j.company} · {j.location} · {j.status}</span><div className="row-actions"><button className="text-btn" onClick={()=>viewApplicants(j)}>Applicants ↗</button><button className="text-btn" onClick={()=>{setEditingJob(j);setJobForm({title:j.title,company:j.company,location:j.location,type:j.type,salary:j.salary||'',description:j.description,skills:(j.skills||[]).join(', ')});setModal('editJob')}}>Edit</button>{j.status==='published'?<button className="text-btn" onClick={()=>changeJobStatus(j,'closed')}>Close</button>:<button className="text-btn" onClick={()=>changeJobStatus(j,'published')}>Republish</button>}<button className="text-btn danger" onClick={()=>deleteJob(j)}>Delete</button></div></div>):<p className="muted">You have not posted any jobs yet.</p>}</>}
      {modal==='recruiterApplicants'&&<><div className="eyebrow">HIRING WORKSPACE</div><h2>Applicants</h2><p className="muted">{selectedJob?.title}</p>{applications.length?applications.map(a=><div className="application" key={a._id}><b>{a.candidate?.name||'Candidate'}</b><span>{a.candidate?.email||''} · {a.candidate?.headline||'Candidate profile'}</span><i>{a.status}</i><select value={a.status} onChange={e=>updateStatus(a._id,e.target.value)}>{['submitted','reviewing','shortlisted','rejected','hired'].map(x=><option key={x} value={x}>{x}</option>)}</select></div>):<p className="muted">No applications received for this role yet.</p>}</>}
      {modal==='applications'&&<><div className="eyebrow">YOUR JOB SEARCH</div><h2>My applications</h2>{applications.length?applications.map(a=><div className="application" key={a._id}><b>{a.job?.title||'Job'}</b><span>{a.job?.company||''}</span><i>{a.status}</i></div>):<p className="muted">You haven't applied to any jobs yet.</p>}</>}
    </div></div>}
  </div>
}
export default App;