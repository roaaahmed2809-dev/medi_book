import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import apiFetch from '@/lib/api';


const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  const { toast } = useToast();

  const [availability, setAvailability] = useState<any[]>([]);
  const [availDate, setAvailDate] = useState('');
  const [availStartTime, setAvailStartTime] = useState('');
  const [availEndTime, setAvailEndTime] = useState('');

  const [profile, setProfile] = useState<any>(null);
  const [specialty, setSpecialty] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');

  const [schedule, setSchedule] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    loadAvailability();
    loadProfile();
    loadSchedule();
    loadNotifications();
  }, [user]);

  useEffect(() => {
    const t = setInterval(() => {
      loadSchedule();
      loadNotifications();
    }, 15000);
    return () => clearInterval(t);
  }, []);

  const loadAvailability = async () => {
    try {
      const av = await apiFetch('/doctors/me/availability');
      setAvailability(av || []);
    } catch (err) {}
  };

  const addAvailability = async () => {
    try {
      if (!availDate || !availStartTime || !availEndTime) {
        toast({ title: 'Invalid input' });
        return;
      }
      const start = new Date(`${availDate}T${availStartTime}`);
      const end = new Date(`${availDate}T${availEndTime}`);
      const now = new Date();
      if (start <= now) {
        toast({ title: 'Start time must be in the future' });
        return;
      }
      if (start >= end) {
        toast({ title: 'Start time must be before end time' });
        return;
      }
      await apiFetch('/doctors/me/availability', {
        method: 'POST',
        body: JSON.stringify({ start: start.toISOString(), end: end.toISOString() }),
      });
      setAvailDate('');
      setAvailStartTime('');
      setAvailEndTime('');
      loadAvailability();
      toast({ title: 'Added' });
    } catch (err: any) {
      toast({
        title: 'Failed',
        description: err.message || 'Unable to add',
        variant: 'destructive',
      });
    }
  };

  const removeAvailability = async (id: string) => {
    try {
      await apiFetch(`/doctors/me/availability/${id}`, { method: 'DELETE' });
      setAvailability((prev) => prev.filter((a) => a._id !== id));
      toast({ title: 'Removed' });
    } catch (err: any) {
      toast({
        title: 'Failed',
        description: err.message || 'Unable to remove',
        variant: 'destructive',
      });
    }
  };

  const loadProfile = async () => {
    try {
      const p = await apiFetch('/doctors/me');
      setProfile(p);
      setSpecialty(p?.specialty || '');
      setDescription(p?.description || '');
      setLocation(p?.location || '');
    } catch (err) {}
  };

  const saveProfile = async () => {
    try {
      const updated = await apiFetch('/doctors/me/profile', {
        method: 'PUT',
        body: JSON.stringify({
          specialty,
          description,
          location,
        }),
      });
      setProfile(updated);
      toast({ title: 'Profile saved' });
    } catch (err: any) {
      toast({
        title: 'Failed',
        description: err.message || 'Unable to save',
        variant: 'destructive',
      });
    }
  };

  const loadSchedule = async () => {
    try {
      const appts = await apiFetch('/appointments/my');
      setSchedule((appts || []).filter(a => a.status === 'Confirmed'));
    } catch (err) {}
  };

  const loadNotifications = async () => {
    try {
      const appts = await apiFetch('/appointments/my');
      const pending = (appts || []).filter((a) => a.status === 'Pending');
      setNotifications(pending);
    } catch (err) {}
  };

  const handleConfirm = async (id: string) => {
    try {
      await apiFetch(`/appointments/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'Confirmed' }),
      });
      loadSchedule();
      loadNotifications();
      toast({ title: 'Confirmed' });
    } catch (err: any) {
      toast({
        title: 'Failed',
        description: err.message || 'Unable to confirm',
        variant: 'destructive',
      });
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await apiFetch(`/appointments/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'Cancelled' }),
      });
      loadSchedule();
      loadNotifications();
      toast({ title: 'Cancelled' });
    } catch (err: any) {
      toast({
        title: 'Failed',
        description: err.message || 'Unable to cancel',
        variant: 'destructive',
      });
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await apiFetch(`/appointments/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'Completed' }),
      });
      loadSchedule();
      loadNotifications();
      toast({ title: 'Marked as Completed' });
    } catch (err: any) {
      toast({
        title: 'Failed',
        description: err.message || 'Unable to mark as completed',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="p-6 bg-background min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">Doctor Profile</h1>
            <p className="text-muted-foreground">
              Manage your appointments and patients
            </p>
          </div>
          <div>
            <Button variant="ghost" onClick={() => logout()}>
              Logout
            </Button>
          </div>
        </div>

        <Tabs defaultValue="appointments" className="space-y-6">
          <TabsList className="grid grid-cols-3 gap-2">
            <TabsTrigger value="appointments">Appointments</TabsTrigger>
            <TabsTrigger value="availability">Availability</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          <TabsContent value="appointments">
            <Card className="mb-4">
              <CardHeader>
                <CardTitle>Requests</CardTitle>
              </CardHeader>
              <CardContent>
                {notifications.length === 0 ? (
                  <p>No requests</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n._id}
                      className="flex justify-between items-center border rounded p-2 mb-2"
                    >
                      <div className="flex items-center space-x-3">
                        <Avatar>
                          <AvatarFallback>{n.patient?.name?.charAt(0) || 'P'}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{n.patient?.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(n.datetime).toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button onClick={() => handleConfirm(n._id)}>
                          Confirm
                        </Button>
                        <Button variant="destructive" onClick={() => handleCancel(n._id)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>All Appointments</CardTitle>
              </CardHeader>
              <CardContent>
                {schedule.length === 0 ? (
                  <p>No appointments</p>
                ) : (
                  schedule.map((a) => (
                    <div
                      key={a._id}
                      className="border rounded p-2 mb-2 flex justify-between items-center"
                    >
                      <div className="flex items-center space-x-3">
                        <Avatar>
                          <AvatarFallback>{a.patient?.name?.charAt(0) || 'P'}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">
                            {new Date(a.datetime).toLocaleString()}
                          </div>
                      <div className="text-sm text-muted-foreground">
                            Patient: {a.patient?.name}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {a.status === 'Confirmed' && (
                          <>
                            <Button variant="default" size="sm" onClick={() => handleComplete(a._id)}>
                             Completed
                            </Button>
                            <Button variant="destructive" size="sm" onClick={() => handleCancel(a._id)}>
                              Cancel
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="availability">
            <Card>
              <CardHeader>
                <CardTitle>Availability</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2 mb-4">
                  <div>
                    <Label htmlFor="avail-date">Date</Label>
                    <Input
                      id="avail-date"
                      name="avail-date"
                      type="date"
                      value={availDate}
                      onChange={(e) => setAvailDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="avail-start">Start Time</Label>
                    <Input
                      id="avail-start"
                      name="avail-start"
                      type="time"
                      value={availStartTime}
                      onChange={(e) => setAvailStartTime(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="avail-end">End Time</Label>
                    <Input
                      id="avail-end"
                      name="avail-end"
                      type="time"
                      value={availEndTime}
                      onChange={(e) => setAvailEndTime(e.target.value)}
                    />
                  </div>
                  <Button onClick={addAvailability}>Add</Button>
                </div>

                {availability.length === 0 ? (
                  <p>No availability set.</p>
                ) : (
                  availability.map((a) => (
                    <div
                      key={a._id}
                      className="flex justify-between items-center border-b py-2"
                    >
                      <div>
                        {new Date(a.start).toLocaleString()} —{' '}
                        {new Date(a.end).toLocaleString()}
                      </div>
                      <div>
                        <Button
                          variant="ghost"
                          onClick={() => removeAvailability(a._id)}
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Edit Profile</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-4">
                    <Avatar>
                      <AvatarFallback>{user?.name?.charAt(0) || 'D'}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm text-muted-foreground"></p>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="specialty">Specialty</Label>
                    <Input
                      id="specialty"
                      name="specialty"
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      name="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      name="location"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>
                  <div>
                    <Button onClick={saveProfile}>Save</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default DoctorDashboard;
