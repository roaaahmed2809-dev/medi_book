import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import apiFetch from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

const PatientDashboard = () => {
  const { user, logout } = useAuth();
  const { toast } = useToast();

  const [appointments, setAppointments] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');

  useEffect(()=>{ loadAppointments(); }, []);

  useEffect(() => {
    const t = setInterval(() => {
      loadAppointments();
    }, 15000);
    return () => clearInterval(t);
  }, []);

  const loadAppointments = async () => {
    try {
      const appts = await apiFetch('/appointments/my');
      setAppointments((appts||[]).filter((a:any)=> a.status !== 'Cancelled' && a.status !== 'Completed'));
      setHistory((appts||[]).filter((a:any)=> a.status === 'Cancelled' || a.status === 'Completed'));
    } catch (err) {}
  };

  const saveProfile = async () => {
    try {
      await apiFetch('/patients/me/profile', { 
        method: 'PUT', 
        body: JSON.stringify({ name, phone }) 
      });
      toast({ title: 'Saved' });
    } catch (err:any) { toast({ title: 'Failed', description: err.message||'Unable to save', variant: 'destructive' }); }
  };

  const cancelAppointment = async (id: string) => {
    try {
      await apiFetch(`/appointments/${id}/status`, { method: 'PUT', body: { status: 'Cancelled' } });
      toast({ title: 'Appointment cancelled' });
      loadAppointments();
    } catch (err) {
      toast({ title: 'Error cancelling appointment', variant: 'destructive' });
    }
  };

  return (
    <div className="p-6 bg-background min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">Patient Profile</h1>
            <p className="text-muted-foreground">Manage your appointments and profile</p>
          </div>
          <div>
            <Button variant="ghost" onClick={()=> logout()}>Logout</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Card>
              <CardHeader><CardTitle>Your profile</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-4">
                    <Avatar>
                      <AvatarFallback>{user?.name?.charAt(0) || 'P'}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm text-muted-foreground"></p>
                    </div>
                  </div>
                  <div><Label>Full name</Label><Input value={name} onChange={(e)=> setName(e.target.value)} /></div>
                  <div><Label>Phone</Label><Input value={phone} onChange={(e)=> setPhone(e.target.value)} /></div>
                  <div className="flex space-x-2"><Button onClick={saveProfile}>Save</Button></div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="md:col-span-2">
            <Card>
              <CardHeader><CardTitle>Upcoming appointments</CardTitle></CardHeader>
              <CardContent>
                {appointments.length === 0 ? <p>No upcoming appointments</p> : appointments.map(a => (
                  <div key={a._id} className="border rounded p-2 mb-2 flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                      <Avatar>
                        <AvatarFallback>{a.doctor?.name?.charAt(0) || 'D'}</AvatarFallback>
                      </Avatar>
                      <div>
                    <div className="font-medium">{a.doctor?.name || 'Doctor'}</div>
                    <div className="text-sm text-muted-foreground">{new Date(a.datetime).toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">
                      Specialty: {a.doctorProfile?.specialty || 'N/A'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Location: {a.doctorProfile?.location || 'N/A'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Description: {a.doctorProfile?.description || 'N/A'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Status: {a.status}
                    </div>
                  </div>
                </div>
                <div>
                  {a.status === 'Pending' && <Button variant="ghost" onClick={() => cancelAppointment(a._id)}>Cancel</Button>}
                </div>
                </div>
                ))}
              </CardContent>
            </Card>

            <Card className="mt-4">
              <CardHeader><CardTitle>History</CardTitle></CardHeader>
              <CardContent>
                {history.length === 0 ? <p>No history</p> : history.map(h => (
                  <div key={h._id} className="border rounded p-2 mb-2 flex items-center space-x-3">
                    <Avatar>
                      <AvatarFallback>{h.doctor?.name?.charAt(0) || 'D'}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{h.doctor?.name || 'Doctor'}</div>
                      <div className="text-sm text-muted-foreground">{new Date(h.datetime).toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">Status: {h.status}</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
