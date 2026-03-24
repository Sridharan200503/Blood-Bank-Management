/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, ReactNode } from 'react';
import { 
  Droplet, 
  Users, 
  Hospital as HospitalIcon, 
  ClipboardList, 
  Download, 
  Plus, 
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  Trash2,
  LayoutDashboard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Types
type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

interface Donor {
  id: string;
  name: string;
  bloodGroup: BloodGroup;
}

interface BloodUnit {
  id: string;
  donorId: string;
  quantity: number; // in ml
  expiryDate: string;
  bloodGroup: BloodGroup;
}

interface Hospital {
  id: string;
  name: string;
  city: string;
}

interface BloodRequest {
  id: string;
  hospitalId: string;
  requestDate: string;
  status: 'Pending' | 'Fulfilled' | 'Cancelled';
  bloodGroup: BloodGroup;
  quantity: number;
}

export default function App() {
  // State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'donors' | 'units' | 'hospitals' | 'requests'>('dashboard');
  const [donors, setDonors] = useState<Donor[]>([]);
  const [units, setUnits] = useState<BloodUnit[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);

  // Load initial data
  useEffect(() => {
    const savedDonors = localStorage.getItem('bms_donors');
    const savedUnits = localStorage.getItem('bms_units');
    const savedHospitals = localStorage.getItem('bms_hospitals');
    const savedRequests = localStorage.getItem('bms_requests');

    if (savedDonors) setDonors(JSON.parse(savedDonors));
    else {
      const initialDonors: Donor[] = [
        { id: 'D001', name: 'John Doe', bloodGroup: 'O+' },
        { id: 'D002', name: 'Jane Smith', bloodGroup: 'A-' },
        { id: 'D003', name: 'Robert Brown', bloodGroup: 'B+' },
      ];
      setDonors(initialDonors);
      localStorage.setItem('bms_donors', JSON.stringify(initialDonors));
    }

    if (savedUnits) setUnits(JSON.parse(savedUnits));
    else {
      const initialUnits: BloodUnit[] = [
        { id: 'U001', donorId: 'D001', quantity: 450, expiryDate: '2026-05-20', bloodGroup: 'O+' },
        { id: 'U002', donorId: 'D002', quantity: 450, expiryDate: '2026-06-15', bloodGroup: 'A-' },
      ];
      setUnits(initialUnits);
      localStorage.setItem('bms_units', JSON.stringify(initialUnits));
    }

    if (savedHospitals) setHospitals(JSON.parse(savedHospitals));
    else {
      const initialHospitals: Hospital[] = [
        { id: 'H001', name: 'City General Hospital', city: 'Metropolis' },
        { id: 'H002', name: 'St. Mary\'s Clinic', city: 'Gotham' },
      ];
      setHospitals(initialHospitals);
      localStorage.setItem('bms_hospitals', JSON.stringify(initialHospitals));
    }

    if (savedRequests) setRequests(JSON.parse(savedRequests));
    else {
      const initialRequests: BloodRequest[] = [
        { id: 'R001', hospitalId: 'H001', requestDate: '2026-03-24', status: 'Pending', bloodGroup: 'O+', quantity: 900 },
      ];
      setRequests(initialRequests);
      localStorage.setItem('bms_requests', JSON.stringify(initialRequests));
    }
  }, []);

  // Save data whenever it changes
  useEffect(() => {
    localStorage.setItem('bms_donors', JSON.stringify(donors));
    localStorage.setItem('bms_units', JSON.stringify(units));
    localStorage.setItem('bms_hospitals', JSON.stringify(hospitals));
    localStorage.setItem('bms_requests', JSON.stringify(requests));
  }, [donors, units, hospitals, requests]);

  // SQL Script Generator
  const downloadSqlScript = () => {
    let sql = `-- Blood Management System Database Export
-- Generated on: ${new Date().toLocaleString()}

CREATE DATABASE IF NOT EXISTS blood_management;
USE blood_management;

-- Table: Donor
CREATE TABLE IF NOT EXISTS Donor (
    Donor_ID VARCHAR(50) PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Blood_Group VARCHAR(5) NOT NULL
);

-- Table: Hospital
CREATE TABLE IF NOT EXISTS Hospital (
    Hospital_ID VARCHAR(50) PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    City VARCHAR(100) NOT NULL
);

-- Table: Blood_Unit
CREATE TABLE IF NOT EXISTS Blood_Unit (
    Unit_ID VARCHAR(50) PRIMARY KEY,
    Donor_ID VARCHAR(50),
    Quantity INT NOT NULL,
    Expiry_Date DATE NOT NULL,
    Blood_Group VARCHAR(5) NOT NULL,
    FOREIGN KEY (Donor_ID) REFERENCES Donor(Donor_ID)
);

-- Table: Request
CREATE TABLE IF NOT EXISTS Request (
    Request_ID VARCHAR(50) PRIMARY KEY,
    Hospital_ID VARCHAR(50),
    Request_Date DATE NOT NULL,
    Status VARCHAR(20) NOT NULL,
    Blood_Group VARCHAR(5) NOT NULL,
    Quantity INT NOT NULL,
    FOREIGN KEY (Hospital_ID) REFERENCES Hospital(Hospital_ID)
);

-- Insert Data
${donors.map(d => `INSERT INTO Donor (Donor_ID, Name, Blood_Group) VALUES ('${d.id}', '${d.name}', '${d.bloodGroup}');`).join('\n')}

${hospitals.map(h => `INSERT INTO Hospital (Hospital_ID, Name, City) VALUES ('${h.id}', '${h.name}', '${h.city}');`).join('\n')}

${units.map(u => `INSERT INTO Blood_Unit (Unit_ID, Donor_ID, Quantity, Expiry_Date, Blood_Group) VALUES ('${u.id}', '${u.donorId}', ${u.quantity}, '${u.expiryDate}', '${u.bloodGroup}');`).join('\n')}

${requests.map(r => `INSERT INTO Request (Request_ID, Hospital_ID, Request_Date, Status, Blood_Group, Quantity) VALUES ('${r.id}', '${r.hospitalId}', '${r.requestDate}', '${r.status}', '${r.bloodGroup}', ${r.quantity});`).join('\n')}
`;

    const blob = new Blob([sql], { type: 'text/sql' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'blood_management_system.sql';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Stats
  const stats = useMemo(() => ({
    totalDonors: donors.length,
    totalUnits: units.length,
    totalHospitals: hospitals.length,
    pendingRequests: requests.filter(r => r.status === 'Pending').length,
    totalQuantity: units.reduce((acc, u) => acc + u.quantity, 0)
  }), [donors, units, hospitals, requests]);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans">
      {/* Sidebar / Navigation */}
      <div className="flex flex-col md:flex-row min-h-screen">
        <aside className="w-full md:w-64 bg-white border-r border-neutral-200 p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-10">
            <div className="bg-red-600 p-2 rounded-lg">
              <Droplet className="text-white" size={24} />
            </div>
            <h1 className="font-bold text-xl tracking-tight">BloodSync</h1>
          </div>

          <nav className="flex-1 space-y-2">
            <NavItem 
              active={activeTab === 'dashboard'} 
              onClick={() => setActiveTab('dashboard')} 
              icon={<LayoutDashboard size={20} />} 
              label="Dashboard" 
            />
            <NavItem 
              active={activeTab === 'donors'} 
              onClick={() => setActiveTab('donors')} 
              icon={<Users size={20} />} 
              label="Donors" 
            />
            <NavItem 
              active={activeTab === 'units'} 
              onClick={() => setActiveTab('units')} 
              icon={<Droplet size={20} />} 
              label="Blood Units" 
            />
            <NavItem 
              active={activeTab === 'hospitals'} 
              onClick={() => setActiveTab('hospitals')} 
              icon={<HospitalIcon size={20} />} 
              label="Hospitals" 
            />
            <NavItem 
              active={activeTab === 'requests'} 
              onClick={() => setActiveTab('requests')} 
              icon={<ClipboardList size={20} />} 
              label="Requests" 
            />
          </nav>

          <button 
            onClick={downloadSqlScript}
            className="mt-auto flex items-center gap-2 w-full p-3 bg-neutral-900 text-white rounded-xl hover:bg-neutral-800 transition-colors"
          >
            <Download size={18} />
            <span className="font-medium">Download SQL</span>
          </button>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 md:p-10 overflow-y-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="flex justify-between items-end">
                  <div>
                    <h2 className="text-3xl font-bold">System Overview</h2>
                    <p className="text-neutral-500">Real-time status of blood management</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-neutral-400 uppercase tracking-wider">Last Updated</p>
                    <p className="font-mono text-sm">{new Date().toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <StatCard label="Total Donors" value={stats.totalDonors} icon={<Users className="text-blue-600" />} />
                  <StatCard label="Blood Units" value={stats.totalUnits} icon={<Droplet className="text-red-600" />} />
                  <StatCard label="Hospitals" value={stats.totalHospitals} icon={<HospitalIcon className="text-emerald-600" />} />
                  <StatCard label="Pending Requests" value={stats.pendingRequests} icon={<ClipboardList className="text-amber-600" />} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm">
                    <h3 className="text-lg font-bold mb-4">Recent Requests</h3>
                    <div className="space-y-4">
                      {requests.slice(0, 5).map(req => (
                        <div key={req.id} className="flex items-center justify-between p-3 bg-neutral-50 rounded-xl">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${req.status === 'Pending' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
                              {req.status === 'Pending' ? <Clock size={18} /> : <CheckCircle2 size={18} />}
                            </div>
                            <div>
                              <p className="font-bold text-sm">{hospitals.find(h => h.id === req.hospitalId)?.name || 'Unknown'}</p>
                              <p className="text-xs text-neutral-500">{req.bloodGroup} • {req.quantity}ml</p>
                            </div>
                          </div>
                          <span className={`text-xs font-bold px-2 py-1 rounded-full ${req.status === 'Pending' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                            {req.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm">
                    <h3 className="text-lg font-bold mb-4">Inventory by Blood Group</h3>
                    <div className="grid grid-cols-4 gap-4">
                      {(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as BloodGroup[]).map(bg => {
                        const count = units.filter(u => u.bloodGroup === bg).length;
                        return (
                          <div key={bg} className="flex flex-col items-center p-3 border border-neutral-100 rounded-xl hover:bg-neutral-50 transition-colors">
                            <span className="text-xs font-bold text-neutral-400 mb-1">{bg}</span>
                            <span className="text-xl font-bold">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'donors' && (
              <DonorSection donors={donors} setDonors={setDonors} />
            )}

            {activeTab === 'units' && (
              <UnitSection units={units} setUnits={setUnits} donors={donors} />
            )}

            {activeTab === 'hospitals' && (
              <HospitalSection hospitals={hospitals} setHospitals={setHospitals} />
            )}

            {activeTab === 'requests' && (
              <RequestSection requests={requests} setRequests={setRequests} hospitals={hospitals} />
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

// Sub-components
function NavItem({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-3 w-full p-3 rounded-xl transition-all ${
        active 
          ? 'bg-red-50 text-red-600 font-bold' 
          : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900'
      }`}
    >
      {icon}
      <span>{label}</span>
      {active && <motion.div layoutId="nav-active" className="ml-auto w-1.5 h-1.5 rounded-full bg-red-600" />}
    </button>
  );
}

function StatCard({ label, value, icon }: { label: string, value: number | string, icon: ReactNode }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-neutral-500 mb-1">{label}</p>
        <p className="text-3xl font-bold">{value}</p>
      </div>
      <div className="p-3 bg-neutral-50 rounded-xl">
        {icon}
      </div>
    </div>
  );
}

// Sections
function DonorSection({ donors, setDonors }: { donors: Donor[], setDonors: (d: Donor[]) => void }) {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newBG, setNewBG] = useState<BloodGroup>('O+');

  const addDonor = () => {
    if (!newName) return;
    const newDonor: Donor = {
      id: `D${String(donors.length + 1).padStart(3, '0')}`,
      name: newName,
      bloodGroup: newBG
    };
    setDonors([...donors, newDonor]);
    setNewName('');
    setIsAdding(false);
  };

  const deleteDonor = (id: string) => {
    setDonors(donors.filter(d => d.id !== id));
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Donors</h2>
          <p className="text-neutral-500">Manage blood donor information</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
        >
          <Plus size={18} />
          <span>Add Donor</span>
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-2xl border border-red-100 shadow-lg animate-in fade-in slide-in-from-top-4">
          <h3 className="font-bold mb-4">New Donor Registration</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input 
              type="text" 
              placeholder="Full Name" 
              className="p-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
              value={newName}
              onChange={e => setNewName(e.target.value)}
            />
            <select 
              className="p-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
              value={newBG}
              onChange={e => setNewBG(e.target.value as BloodGroup)}
            >
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
            <div className="flex gap-2">
              <button onClick={addDonor} className="flex-1 bg-red-600 text-white rounded-xl font-bold">Save</button>
              <button onClick={() => setIsAdding(false)} className="px-4 border border-neutral-200 rounded-xl">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-neutral-50 border-bottom border-neutral-200">
            <tr>
              <th className="p-4 font-bold text-sm text-neutral-500 uppercase tracking-wider">ID</th>
              <th className="p-4 font-bold text-sm text-neutral-500 uppercase tracking-wider">Name</th>
              <th className="p-4 font-bold text-sm text-neutral-500 uppercase tracking-wider">Blood Group</th>
              <th className="p-4 font-bold text-sm text-neutral-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {donors.map(donor => (
              <tr key={donor.id} className="hover:bg-neutral-50 transition-colors">
                <td className="p-4 font-mono text-sm">{donor.id}</td>
                <td className="p-4 font-bold">{donor.name}</td>
                <td className="p-4">
                  <span className="px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-bold">{donor.bloodGroup}</span>
                </td>
                <td className="p-4">
                  <button onClick={() => deleteDonor(donor.id)} className="text-neutral-400 hover:text-red-600 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

function UnitSection({ units, setUnits, donors }: { units: BloodUnit[], setUnits: (u: BloodUnit[]) => void, donors: Donor[] }) {
  const [isAdding, setIsAdding] = useState(false);
  const [donorId, setDonorId] = useState('');
  const [quantity, setQuantity] = useState(450);
  const [expiry, setExpiry] = useState('');

  const addUnit = () => {
    if (!donorId || !expiry) return;
    const donor = donors.find(d => d.id === donorId);
    if (!donor) return;

    const newUnit: BloodUnit = {
      id: `U${String(units.length + 1).padStart(3, '0')}`,
      donorId,
      quantity,
      expiryDate: expiry,
      bloodGroup: donor.bloodGroup
    };
    setUnits([...units, newUnit]);
    setIsAdding(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Blood Units</h2>
          <p className="text-neutral-500">Inventory of available blood units</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
        >
          <Plus size={18} />
          <span>Add Unit</span>
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-2xl border border-red-100 shadow-lg">
          <h3 className="font-bold mb-4">New Blood Donation</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <select 
              className="p-3 border border-neutral-200 rounded-xl outline-none"
              value={donorId}
              onChange={e => setDonorId(e.target.value)}
            >
              <option value="">Select Donor</option>
              {donors.map(d => (
                <option key={d.id} value={d.id}>{d.name} ({d.bloodGroup})</option>
              ))}
            </select>
            <input 
              type="number" 
              placeholder="Quantity (ml)" 
              className="p-3 border border-neutral-200 rounded-xl outline-none"
              value={quantity}
              onChange={e => setQuantity(Number(e.target.value))}
            />
            <input 
              type="date" 
              className="p-3 border border-neutral-200 rounded-xl outline-none"
              value={expiry}
              onChange={e => setExpiry(e.target.value)}
            />
            <div className="flex gap-2">
              <button onClick={addUnit} className="flex-1 bg-red-600 text-white rounded-xl font-bold">Record</button>
              <button onClick={() => setIsAdding(false)} className="px-4 border border-neutral-200 rounded-xl">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-neutral-50 border-bottom border-neutral-200">
            <tr>
              <th className="p-4 font-bold text-sm text-neutral-500 uppercase tracking-wider">Unit ID</th>
              <th className="p-4 font-bold text-sm text-neutral-500 uppercase tracking-wider">Donor</th>
              <th className="p-4 font-bold text-sm text-neutral-500 uppercase tracking-wider">Blood Group</th>
              <th className="p-4 font-bold text-sm text-neutral-500 uppercase tracking-wider">Quantity</th>
              <th className="p-4 font-bold text-sm text-neutral-500 uppercase tracking-wider">Expiry Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {units.map(unit => (
              <tr key={unit.id} className="hover:bg-neutral-50 transition-colors">
                <td className="p-4 font-mono text-sm">{unit.id}</td>
                <td className="p-4 font-bold">{donors.find(d => d.id === unit.donorId)?.name || 'Unknown'}</td>
                <td className="p-4">
                  <span className="px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-bold">{unit.bloodGroup}</span>
                </td>
                <td className="p-4">{unit.quantity}ml</td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-neutral-400" />
                    <span>{unit.expiryDate}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

function HospitalSection({ hospitals, setHospitals }: { hospitals: Hospital[], setHospitals: (h: Hospital[]) => void }) {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');

  const addHospital = () => {
    if (!name || !city) return;
    const newHospital: Hospital = {
      id: `H${String(hospitals.length + 1).padStart(3, '0')}`,
      name,
      city
    };
    setHospitals([...hospitals, newHospital]);
    setName('');
    setCity('');
    setIsAdding(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Hospitals</h2>
          <p className="text-neutral-500">Registered healthcare facilities</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors"
        >
          <Plus size={18} />
          <span>Add Hospital</span>
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-lg">
          <h3 className="font-bold mb-4">Register New Hospital</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input 
              type="text" 
              placeholder="Hospital Name" 
              className="p-3 border border-neutral-200 rounded-xl outline-none"
              value={name}
              onChange={e => setName(e.target.value)}
            />
            <input 
              type="text" 
              placeholder="City" 
              className="p-3 border border-neutral-200 rounded-xl outline-none"
              value={city}
              onChange={e => setCity(e.target.value)}
            />
            <div className="flex gap-2">
              <button onClick={addHospital} className="flex-1 bg-emerald-600 text-white rounded-xl font-bold">Register</button>
              <button onClick={() => setIsAdding(false)} className="px-4 border border-neutral-200 rounded-xl">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {hospitals.map(hospital => (
          <div key={hospital.id} className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm hover:border-emerald-200 transition-all group">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <HospitalIcon size={24} />
              </div>
              <span className="font-mono text-xs text-neutral-400">{hospital.id}</span>
            </div>
            <h3 className="font-bold text-lg mb-1">{hospital.name}</h3>
            <p className="text-neutral-500 text-sm flex items-center gap-1">
              <Search size={14} />
              {hospital.city}
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function RequestSection({ requests, setRequests, hospitals }: { requests: BloodRequest[], setRequests: (r: BloodRequest[]) => void, hospitals: Hospital[] }) {
  const [isAdding, setIsAdding] = useState(false);
  const [hospitalId, setHospitalId] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [quantity, setQuantity] = useState(450);

  const addRequest = () => {
    if (!hospitalId) return;
    const newRequest: BloodRequest = {
      id: `R${String(requests.length + 1).padStart(3, '0')}`,
      hospitalId,
      requestDate: new Date().toISOString().split('T')[0],
      status: 'Pending',
      bloodGroup,
      quantity
    };
    setRequests([...requests, newRequest]);
    setIsAdding(false);
  };

  const fulfillRequest = (id: string) => {
    setRequests(requests.map(r => r.id === id ? { ...r, status: 'Fulfilled' } : r));
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Blood Requests</h2>
          <p className="text-neutral-500">Manage and fulfill hospital requests</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition-colors"
        >
          <Plus size={18} />
          <span>New Request</span>
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-2xl border border-amber-100 shadow-lg">
          <h3 className="font-bold mb-4">Raise Blood Request</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <select 
              className="p-3 border border-neutral-200 rounded-xl outline-none"
              value={hospitalId}
              onChange={e => setHospitalId(e.target.value)}
            >
              <option value="">Select Hospital</option>
              {hospitals.map(h => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
            <select 
              className="p-3 border border-neutral-200 rounded-xl outline-none"
              value={bloodGroup}
              onChange={e => setBloodGroup(e.target.value as BloodGroup)}
            >
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
            <input 
              type="number" 
              placeholder="Quantity (ml)" 
              className="p-3 border border-neutral-200 rounded-xl outline-none"
              value={quantity}
              onChange={e => setQuantity(Number(e.target.value))}
            />
            <div className="flex gap-2">
              <button onClick={addRequest} className="flex-1 bg-amber-600 text-white rounded-xl font-bold">Submit</button>
              <button onClick={() => setIsAdding(false)} className="px-4 border border-neutral-200 rounded-xl">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-neutral-50 border-bottom border-neutral-200">
            <tr>
              <th className="p-4 font-bold text-sm text-neutral-500 uppercase tracking-wider">Req ID</th>
              <th className="p-4 font-bold text-sm text-neutral-500 uppercase tracking-wider">Hospital</th>
              <th className="p-4 font-bold text-sm text-neutral-500 uppercase tracking-wider">Blood Group</th>
              <th className="p-4 font-bold text-sm text-neutral-500 uppercase tracking-wider">Quantity</th>
              <th className="p-4 font-bold text-sm text-neutral-500 uppercase tracking-wider">Status</th>
              <th className="p-4 font-bold text-sm text-neutral-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {requests.map(req => (
              <tr key={req.id} className="hover:bg-neutral-50 transition-colors">
                <td className="p-4 font-mono text-sm">{req.id}</td>
                <td className="p-4 font-bold">{hospitals.find(h => h.id === req.hospitalId)?.name || 'Unknown'}</td>
                <td className="p-4">
                  <span className="px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-bold">{req.bloodGroup}</span>
                </td>
                <td className="p-4">{req.quantity}ml</td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    req.status === 'Fulfilled' ? 'bg-emerald-100 text-emerald-700' : 
                    req.status === 'Pending' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {req.status}
                  </span>
                </td>
                <td className="p-4">
                  {req.status === 'Pending' && (
                    <button 
                      onClick={() => fulfillRequest(req.id)}
                      className="text-emerald-600 hover:underline text-sm font-bold flex items-center gap-1"
                    >
                      <CheckCircle2 size={16} />
                      Fulfill
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
