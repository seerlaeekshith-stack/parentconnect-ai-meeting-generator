import React, { useState } from 'react';
import { 
  User, 
  School, 
  Upload, 
  Bell, 
  Moon, 
  Sun, 
  Save, 
  Sparkles,
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();

  // Local Form States
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [schoolName, setSchoolName] = useState(user?.schoolName || '');
  const [schoolLogo, setSchoolLogo] = useState(user?.schoolLogo || '');
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [weeklyDigests, setWeeklyDigests] = useState(false);
  
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // File to base64 converter for school logo upload
  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Logo size must be smaller than 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setSchoolLogo(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    
    try {
      await updateProfile({
        displayName,
        schoolName,
        schoolLogo
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } catch (err) {
      alert('Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight dark:text-white text-slate-800">
          Account Settings
        </h1>
        <p className="text-xs dark:text-slate-400 text-slate-500 font-light mt-0.5">
          Configure school branding layouts, modify credentials, and set alerts.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile and School Section */}
        <div className="p-5 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-100 shadow-sm space-y-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Branding & Profile</h3>
          
          <div className="flex flex-col sm:flex-row items-center gap-6 pb-4 border-b dark:border-slate-800">
            {/* Logo image preview */}
            <div className="relative group shrink-0">
              {schoolLogo ? (
                <img 
                  src={schoolLogo} 
                  alt="School Logo" 
                  className="w-20 h-20 rounded-2xl bg-slate-950 border border-slate-700 object-cover" 
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-slate-950 border border-slate-850 flex flex-col items-center justify-center text-slate-500 uppercase font-bold text-lg shrink-0">
                  {displayName.substring(0, 2)}
                </div>
              )}
              
              <label 
                htmlFor="logo-file"
                className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 rounded-2xl flex items-center justify-center text-white cursor-pointer transition text-[9px] font-semibold"
              >
                <Upload className="w-4 h-4 mr-1 shrink-0" />
                <span>Upload</span>
              </label>
              <input 
                id="logo-file"
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden" 
              />
            </div>

            <div className="text-center sm:text-left space-y-1">
              <h4 className="text-xs font-semibold text-white">School Logo</h4>
              <p className="text-[10px] text-slate-500 font-light leading-tight">
                Recommended: 500x500 PNG or JPEG. <br />
                This logo will appear on the exported PDF summary headers.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Display Name */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500">Teacher Display Name</label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                  className="block w-full pl-3 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-xl text-slate-700 dark:text-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500"
                  placeholder="Anita Sharma"
                />
              </div>
            </div>

            {/* School Name */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500">School / Coaching Name</label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  required
                  className="block w-full pl-3 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-xl text-slate-700 dark:text-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500"
                  placeholder="St. Mary School"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Display Settings */}
        <div className="p-5 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-100 shadow-sm space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Visual Preferences</h3>
          
          <div className="flex items-center justify-between py-2 text-xs">
            <div className="space-y-0.5">
              <h4 className="font-semibold text-slate-800 dark:text-slate-200">Interface Dark Mode</h4>
              <p className="text-[10px] text-slate-500 font-light">Reduce screen strain for late-night typing.</p>
            </div>
            
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 border dark:border-slate-800 border-slate-200 rounded-xl bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 text-slate-500 hover:text-white transition flex items-center space-x-1 text-[10px] font-semibold"
            >
              {isDarkMode ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-accent-400" />
                  <span>Dark Active</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Light Active</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Alerts / Notifications Settings */}
        <div className="p-5 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-100 shadow-sm space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Notifications</h3>
          
          {/* Item 1 */}
          <div className="flex items-center justify-between py-2 text-xs">
            <div className="space-y-0.5">
              <h4 className="font-semibold text-slate-800 dark:text-slate-200">Email digest notifications</h4>
              <p className="text-[10px] text-slate-500 font-light">Receive copy alerts to your inbox after summary creation.</p>
            </div>
            
            <input 
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
              className="w-4 h-4 rounded text-brand-600 border-slate-700 bg-slate-950 accent-brand-550" 
            />
          </div>

          {/* Item 2 */}
          <div className="flex items-center justify-between py-2 text-xs border-t dark:border-slate-800 pt-4">
            <div className="space-y-0.5">
              <h4 className="font-semibold text-slate-800 dark:text-slate-200">Weekly student concern summary</h4>
              <p className="text-[10px] text-slate-500 font-light">Get a weekly recap of students flagged with Needs Attention.</p>
            </div>
            
            <input 
              type="checkbox"
              checked={weeklyDigests}
              onChange={(e) => setWeeklyDigests(e.target.checked)}
              className="w-4 h-4 rounded text-brand-600 border-slate-700 bg-slate-950 accent-brand-550" 
            />
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5">
            {success && (
              <span className="text-xs text-emerald-400 flex items-center space-x-1">
                <CheckCircle className="w-4 h-4" />
                <span>Settings saved successfully!</span>
              </span>
            )}
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-6 py-2.5 rounded-xl transition shadow-lg shadow-brand-500/10 flex items-center space-x-1.5"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
