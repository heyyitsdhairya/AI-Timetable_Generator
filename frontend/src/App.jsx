import React, { useState } from 'react';
import { Calendar, Settings, SlidersHorizontal, LayoutGrid } from 'lucide-react';
import TimetableView from './components/TimetableView';

const API_URL = 'http://localhost:5000/api/schedule';

function App() {
  const [mode, setMode] = useState('custom'); // 'actual' | 'custom'
  // Custom mode parameters
  const [customParams, setCustomParams] = useState({
    n_courses: 5,
    m_rooms: 4,
    k_slots: 8,
    days: 5,
    generations: 400,
    pop_size: 100,
    mutation_rate: 0.1
  });

  const realTeachers = ['ABJO', 'ANAN', 'CDCT', 'DESH', 'GUTH', 'JRS', 'KAGA', 'MAHE', 'MORO', 'NSR', 'PRAB', 'PWS', 'RABH', 'RIVY', 'SASA', 'SHIV', 'ARPA', 'ASK', 'BKS', 'DESA', 'DEA', 'ARSO'];
  const realRoomsOrig = [
    { id: 'F-302', type: 'lecture' }, { id: 'F-303', type: 'lecture' }, { id: 'F-304', type: 'lecture' }, { id: 'E313', type: 'lecture' }, { id: 'E201', type: 'lecture' },
    { id: 'E212', type: 'lab' }, { id: 'E213', type: 'lab' }, { id: 'E214', type: 'lab' }, { id: 'E112', type: 'lab' }, { id: 'E113', type: 'lab' }
  ];

  const generateSyntheticData = () => {
    const { n_courses, m_rooms, k_slots, days, generations, pop_size, mutation_rate } = customParams;
    const tDivisions = ['Sem 6 (1)', 'Sem 6 (2)', 'Sem 6 (3)', 'Sem 6 (4)'];
    const realSubjects = ['Embedded Sys.', 'AI Systems', 'Comp Comm.', 'Machine Learning', 'Cloud Arch', 'Web Tech', 'Industry 4.0'];

    // Pick from real names up to required amount
    const teachers = realTeachers.slice(0, Math.max(n_courses, 6));
    const rRooms = Array.from({ length: m_rooms }, (_, i) => realRoomsOrig[i % realRoomsOrig.length]);
    const tCourses = [];
    tDivisions.forEach(div => {
      for (let i = 0; i < n_courses; i++) {
        tCourses.push({
          id: realSubjects[i % realSubjects.length],
          teacher: teachers[i],
          divisions: [div],
          type: 'lecture',
          lectures_per_week: 3
        });
      }
      for (let i = 0; i < 5; i++) {
        if (i < n_courses) {
          tCourses.push({
            id: realSubjects[i % realSubjects.length] + ' Lab',
            teacher: teachers[i],
            divisions: [div],
            type: 'lab',
            duration: 2, // Labs MUST be 2 hours
            lectures_per_week: 1
          });
        }
      }
    });
    return {
      divisions: tDivisions,
      days: days,
      slots_per_day: k_slots,
      teachers: teachers,
      rooms: rRooms,
      courses: tCourses,
      fixed_lectures: [],
      generations: generations,
      pop_size: pop_size,
      mutation_rate: mutation_rate
    };
  };

  const actualData = {
    divisions: ['Sem 6 (1)', 'Sem 6 (2)', 'Sem 6 (3)', 'Sem 6 (4)'],
    days: 5,
    slots_per_day: 8,
    teachers: realTeachers,
    rooms: realRoomsOrig,
    courses: [
      // === SEM 6 (1) ===
      { id: 'Embedded Sys.', teacher: 'ABJO', divisions: ['Sem 6 (1)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'Embed Sys Lab', teacher: 'ABJO', divisions: ['Sem 6 (1)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'AI Systems', teacher: 'SASA', divisions: ['Sem 6 (1)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'AI Sys Lab', teacher: 'SASA', divisions: ['Sem 6 (1)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'Comp Comm.', teacher: 'NSR', divisions: ['Sem 6 (1)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'Comp Comm Lab', teacher: 'NSR', divisions: ['Sem 6 (1)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'Machine Learning', teacher: 'RABH', divisions: ['Sem 6 (1)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'ML Lab', teacher: 'MORO', divisions: ['Sem 6 (1)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'Cloud Arch', teacher: 'MORO', divisions: ['Sem 6 (1)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'Cloud Arch Lab', teacher: 'PRAB', divisions: ['Sem 6 (1)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'Web Tech', teacher: 'SHIV', divisions: ['Sem 6 (1)'], type: 'lecture', lectures_per_week: 2 },
      { id: 'Web Tech Lab', teacher: 'SHIV', divisions: ['Sem 6 (1)'], type: 'lab', duration: 2, lectures_per_week: 1 },

      // === SEM 6 (2) ===
      { id: 'Embedded Sys.', teacher: 'MAHE', divisions: ['Sem 6 (2)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'Embed Sys Lab', teacher: 'MAHE', divisions: ['Sem 6 (2)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'AI Systems', teacher: 'SASA', divisions: ['Sem 6 (2)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'AI Sys Lab', teacher: 'BKS', divisions: ['Sem 6 (2)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'Comp Comm.', teacher: 'DESA', divisions: ['Sem 6 (2)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'Comp Comm Lab', teacher: 'ARPA', divisions: ['Sem 6 (2)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'Machine Learning', teacher: 'RABH', divisions: ['Sem 6 (2)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'ML Lab', teacher: 'PWS', divisions: ['Sem 6 (2)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'Cloud Arch', teacher: 'DESA', divisions: ['Sem 6 (2)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'Cloud Arch Lab', teacher: 'MORO', divisions: ['Sem 6 (2)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'Web Tech', teacher: 'SHIV', divisions: ['Sem 6 (2)'], type: 'lecture', lectures_per_week: 2 },
      { id: 'Web Tech Lab', teacher: 'KAGA', divisions: ['Sem 6 (2)'], type: 'lab', duration: 2, lectures_per_week: 1 },

      // === SEM 6 (3) ===
      { id: 'Embedded Sys.', teacher: 'ARSO', divisions: ['Sem 6 (3)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'Embed Sys Lab', teacher: 'ARSO', divisions: ['Sem 6 (3)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'AI Systems', teacher: 'DESA', divisions: ['Sem 6 (3)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'AI Sys Lab', teacher: 'BKS', divisions: ['Sem 6 (3)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'Comp Comm.', teacher: 'DEA', divisions: ['Sem 6 (3)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'Comp Comm Lab', teacher: 'DEA', divisions: ['Sem 6 (3)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'Machine Learning', teacher: 'JRS', divisions: ['Sem 6 (3)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'ML Lab', teacher: 'DESH', divisions: ['Sem 6 (3)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'Cloud Arch', teacher: 'DESH', divisions: ['Sem 6 (3)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'Cloud Arch Lab', teacher: 'ANAN', divisions: ['Sem 6 (3)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'Web Tech', teacher: 'SHIV', divisions: ['Sem 6 (3)'], type: 'lecture', lectures_per_week: 2 },
      { id: 'Web Tech Lab', teacher: 'SHIV', divisions: ['Sem 6 (3)'], type: 'lab', duration: 2, lectures_per_week: 1 },

      // === SEM 6 (4) ===
      { id: 'Embedded Sys.', teacher: 'ANAN', divisions: ['Sem 6 (4)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'Embed Sys Lab', teacher: 'ANAN', divisions: ['Sem 6 (4)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'AI Systems', teacher: 'GUTH', divisions: ['Sem 6 (4)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'AI Sys Lab', teacher: 'GUTH', divisions: ['Sem 6 (4)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'Comp Comm.', teacher: 'DEA', divisions: ['Sem 6 (4)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'Comp Comm Lab', teacher: 'DEA', divisions: ['Sem 6 (4)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'Machine Learning', teacher: 'JRS', divisions: ['Sem 6 (4)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'ML Lab', teacher: 'GAUR', divisions: ['Sem 6 (4)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'Cloud Arch', teacher: 'DESH', divisions: ['Sem 6 (4)'], type: 'lecture', lectures_per_week: 3 },
      { id: 'Cloud Arch Lab', teacher: 'ARSO', divisions: ['Sem 6 (4)'], type: 'lab', duration: 2, lectures_per_week: 2 },
      { id: 'Web Tech', teacher: 'SHIV', divisions: ['Sem 6 (4)'], type: 'lecture', lectures_per_week: 2 },
      { id: 'Web Tech Lab', teacher: 'KAGA', divisions: ['Sem 6 (4)'], type: 'lab', duration: 2, lectures_per_week: 1 },

      // COMMON
      { id: 'CDC Training', teacher: 'CDCT', divisions: ['Sem 6 (1)', 'Sem 6 (2)', 'Sem 6 (3)', 'Sem 6 (4)'], type: 'lecture', duration: 2, lectures_per_week: 1 },
      { id: 'Industry 4.0', teacher: 'MORO', divisions: ['Sem 6 (1)', 'Sem 6 (2)', 'Sem 6 (3)', 'Sem 6 (4)'], type: 'lecture', lectures_per_week: 2 },
      { id: 'Ind 4.0 Lab', teacher: 'PWS', divisions: ['Sem 6 (1)', 'Sem 6 (2)', 'Sem 6 (3)', 'Sem 6 (4)'], type: 'lab', duration: 2, lectures_per_week: 1 },
      { id: 'Open Elective', teacher: 'ANAN', divisions: ['Sem 6 (1)', 'Sem 6 (2)', 'Sem 6 (3)', 'Sem 6 (4)'], type: 'lecture', lectures_per_week: 2 }
    ],
    fixed_lectures: [],
    generations: 400,
    pop_size: 100
  };

  const data = mode === 'actual' ? actualData : generateSyntheticData();

  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generateTimetable = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (result.success) {
        setSchedule(result.timetable);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message + ". Make sure backend is running on port 5000.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center py-6 px-2 bg-slate-50/30">
      <div className="w-[98%] max-w-[1600px] bg-white rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100 flex flex-col xl:flex-row">

        {/* Sidebar settings */}
        <div className="w-full xl:w-[400px] p-8 bg-slate-50/50 border-r border-slate-100 shrink-0 overflow-y-auto">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg shadow-indigo-200">
              <Calendar className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Scheduler</h1>
              <p className="text-xs font-semibold tracking-wider text-indigo-500 uppercase">Input Engine</p>
            </div>
          </div>

          <div className="bg-slate-100/50 p-2 rounded-xl flex mb-6">
            <button onClick={() => { setMode('actual'); setSchedule(null); }} className={`flex-1 flex gap-2 justify-center items-center py-2 text-sm font-bold rounded-lg transition-all ${mode === 'actual' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}>
              <LayoutGrid size={16} /> Semester 6
            </button>
            <button onClick={() => { setMode('custom'); setSchedule(null); }} className={`flex-1 flex gap-2 justify-center items-center py-2 text-sm font-bold rounded-lg transition-all ${mode === 'custom' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}>
              <SlidersHorizontal size={16} /> Custom Variables
            </button>
          </div>

          <p className="text-slate-500 mb-6 text-sm leading-relaxed">
            {mode === 'custom' ? 'Tune generic n/m/k values constraints dynamically to experiment with schedules.' : 'Schedule based entirely on exact actual constraints from Sem 6 references.'}
          </p>

          {mode === 'custom' && (
            <div className="mb-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500">Courses (n)</label>
                  <input type="number" value={customParams.n_courses} onChange={e => setCustomParams({ ...customParams, n_courses: +e.target.value })} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold" />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500">Rooms (m)</label>
                  <input type="number" value={customParams.m_rooms} onChange={e => setCustomParams({ ...customParams, m_rooms: +e.target.value })} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold" />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500">Slots / Day (k)</label>
                  <input type="number" value={customParams.k_slots} onChange={e => setCustomParams({ ...customParams, k_slots: +e.target.value })} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold" />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500">Days per week</label>
                  <input type="number" value={customParams.days} onChange={e => setCustomParams({ ...customParams, days: +e.target.value })} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold" />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <h3 className="text-[9px] uppercase font-bold text-indigo-500 mb-3 tracking-widest">Advanced Features (GA Settings)</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-semibold text-slate-600">Generations</span>
                    <input type="number" value={customParams.generations} onChange={e => setCustomParams({ ...customParams, generations: +e.target.value })} className="w-20 p-1.5 text-right bg-white border border-slate-200 rounded-md font-mono" />
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-semibold text-slate-600">Pop. Size</span>
                    <input type="number" value={customParams.pop_size} onChange={e => setCustomParams({ ...customParams, pop_size: +e.target.value })} className="w-20 p-1.5 text-right bg-white border border-slate-200 rounded-md font-mono" />
                  </div>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={generateTimetable}
            disabled={loading}
            className={`w-full py-4 px-4 rounded-xl font-bold text-white shadow-xl transition-all relative overflow-hidden group
              ${loading ? 'bg-indigo-400 cursor-wait' : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-200/50 active:scale-[0.98]'}`}
          >
            {loading && <div className="absolute inset-0 bg-white/20 animate-pulse"></div>}
            <span className="relative z-10">{loading ? 'Running GA Generations...' : 'Generate New Timetable'}</span>
          </button>

          {error && (
            <div className="mt-6 p-4 text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-xl font-medium">
              Action failed: {error}
            </div>
          )}

          <div className="mt-12 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">GA Configuration</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Divisions', count: data.divisions.length },
                { label: 'Courses', count: data.courses.length },
                { label: 'Teachers', count: data.teachers.length },
                { label: 'Rooms', count: data.rooms.length }
              ].map(stat => (
                <div key={stat.label} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center items-center">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold mb-1 tracking-wider">{stat.label}</span>
                  <span className="font-black text-xl text-slate-700">{stat.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content View (Timetable) */}
        <div className="w-full xl:w-[calc(100%-360px)] p-6 md:p-10 bg-white min-h-[700px]">
          {schedule ? (
            <TimetableView schedule={schedule} data={data} />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-6">
              <div className="relative">
                <Settings className="w-20 h-20 opacity-20 animate-spin-slow" style={{ animationDuration: '8s' }} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-3 h-3 bg-slate-200 rounded-full"></div>
                </div>
              </div>
              <p className="text-lg font-medium text-slate-400 text-center max-w-sm">
                No timetable generated yet. Run the Genetic Algorithm to populate this schedule.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
