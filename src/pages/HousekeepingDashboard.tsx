import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { HousekeepingTask, Room } from '../types';
import { Sparkles, Check, Clock, AlertTriangle, Wrench, RefreshCw } from 'lucide-react';

export const HousekeepingDashboard: React.FC = () => {
  const [tasks, setTasks] = useState<HousekeepingTask[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHousekeeping = async () => {
    setLoading(true);
    try {
      const [tRes, rRes] = await Promise.all([
        api.getHousekeepingTasks(),
        api.getRooms(),
      ]);
      setTasks(tRes.data);
      setRooms(rRes.data);
    } catch (err) {
      console.error('Failed to load housekeeping tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHousekeeping();
  }, []);

  const handleUpdateStatus = async (taskId: string, newStatus: string) => {
    try {
      await api.updateHousekeepingStatus(taskId, newStatus);
      fetchHousekeeping();
    } catch (err) {
      alert('Failed to update task status');
    }
  };

  const handleQuickRoomClean = async (roomId: string) => {
    try {
      await api.updateRoomStatus(roomId, 'AVAILABLE', true);
      fetchHousekeeping();
    } catch (err) {
      alert('Failed to update room state');
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8">
      <div className="border-b-2 border-[#0F0F0F] pb-6 flex justify-between items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
            SANITATION &amp; MAINTENANCE
          </span>
          <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tighter mt-1">
            HOUSEKEEPING TASK DUTY
          </h1>
        </div>
        <button
          onClick={fetchHousekeeping}
          className="p-3 border border-[#0F0F0F] bg-[#FFFFFF] hover:bg-[#0F0F0F] hover:text-white transition-colors"
          title="Refresh Tasks"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* DIRTY ROOMS REQUIRING CLEANING */}
      <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F]">
        <h3 className="text-lg font-black uppercase tracking-tight mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#FF3E00]" /> Rooms Pending Sanitation Inspection
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {rooms
            .filter((r) => r.status === 'CLEANING' || !r.isClean)
            .map((rm) => (
              <div
                key={rm._id}
                className="p-4 border-2 border-[#0F0F0F] bg-[#F9F9F7] flex flex-col justify-between"
              >
                <div>
                  <span className="text-2xl font-black text-[#0F0F0F]">{rm.roomNumber}</span>
                  <p className="text-[10px] font-bold uppercase text-[#FF3E00] mt-1">{rm.status}</p>
                  <p className="text-[9px] font-serif italic text-[#0F0F0F]/60">
                    {rm.isClean ? 'Inspected Clean' : 'Requires Housekeeping'}
                  </p>
                </div>
                <button
                  onClick={() => handleQuickRoomClean(rm._id)}
                  className="mt-3 w-full py-1.5 bg-[#0F0F0F] text-white text-[10px] font-black uppercase tracking-wider hover:bg-[#FF3E00]"
                >
                  Mark Cleaned
                </button>
              </div>
            ))}
        </div>
      </div>

      {/* ALL HOUSEKEEPING TASKS LIST */}
      <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F]">
        <h3 className="text-lg font-black uppercase tracking-tight mb-4">ASSIGNED HOUSEKEEPING TASKS</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b-2 border-[#0F0F0F] bg-[#F9F9F7] font-black uppercase tracking-wider">
                <th className="p-3">Room</th>
                <th className="p-3">Task Type</th>
                <th className="p-3">Priority</th>
                <th className="p-3">Status</th>
                <th className="p-3">Scheduled Date</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task._id} className="border-b border-[#0F0F0F]/20 hover:bg-[#F9F9F7]">
                  <td className="p-3 font-extrabold text-sm text-[#0F0F0F]">
                    Room {task.room?.roomNumber || 'N/A'}
                  </td>
                  <td className="p-3 font-bold uppercase">{task.taskType}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 text-[9px] font-black uppercase border border-[#0F0F0F] ${
                        task.priority === 'URGENT' || task.priority === 'HIGH'
                          ? 'bg-[#FF3E00] text-white'
                          : 'bg-[#F9F9F7] text-[#0F0F0F]'
                      }`}
                    >
                      {task.priority}
                    </span>
                  </td>
                  <td className="p-3 font-extrabold uppercase">
                    <span className="px-2 py-0.5 bg-[#0F0F0F] text-white text-[9px]">
                      {task.status}
                    </span>
                  </td>
                  <td className="p-3 font-mono">{task.scheduledDate}</td>
                  <td className="p-3 text-right">
                    {task.status === 'PENDING' && (
                      <button
                        onClick={() => handleUpdateStatus(task._id, 'IN_PROGRESS')}
                        className="px-3 py-1 bg-[#0F0F0F] text-white text-[10px] font-bold uppercase tracking-wider hover:bg-[#FF3E00] border border-[#0F0F0F]"
                      >
                        Start Task
                      </button>
                    )}
                    {task.status === 'IN_PROGRESS' && (
                      <button
                        onClick={() => handleUpdateStatus(task._id, 'COMPLETED')}
                        className="px-3 py-1 bg-[#FF3E00] text-white text-[10px] font-bold uppercase tracking-wider hover:bg-[#0F0F0F] border border-[#0F0F0F]"
                      >
                        Complete Task
                      </button>
                    )}
                    {task.status === 'COMPLETED' && (
                      <span className="text-[10px] font-bold uppercase text-emerald-700">Finished</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
