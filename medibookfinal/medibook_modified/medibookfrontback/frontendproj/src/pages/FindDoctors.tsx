import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import apiFetch from '@/lib/api';

interface Doctor {
  _id: string;
  user: { name: string; email: string };
  specialty: string;
  description?: string;
  location?: string;
  availability: { _id: string; start: string; end: string }[];
}

const FindDoctors = () => {
  const { toast } = useToast();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [slotModalOpen, setSlotModalOpen] = useState(false);

  useEffect(() => {
    loadDoctors();
  }, []);

  const loadDoctors = async () => {
    try {
      const docs = await apiFetch('/doctors');
      setDoctors(docs || []);
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Failed to load doctors', variant: 'destructive' });
    }
  };

  const handleBookSlot = async (doctor: Doctor, slot: any) => {
    try {
      await apiFetch('/appointments', {
        method: 'POST',
        body: {
          doctorProfileId: doctor._id,
          slotId: slot._id
        }
      });
      toast({ title: 'Appointment request sent!', description: 'The doctor will confirm soon.' });
      setSlotModalOpen(false);
    } catch (err: any) {
      toast({ title: 'Booking failed', description: err.message || 'Unable to book', variant: 'destructive' });
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Find Doctors</h1>
      {doctors.length === 0 ? (
        <p>No doctors available.</p>
      ) : (
        doctors.map(doc => (
          <Card key={doc._id} className="mb-4">
            <CardHeader>
              <CardTitle>{doc.user.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Specialty: {doc.specialty}</p>
              {doc.description && <p className="text-sm text-muted-foreground">Description: {doc.description}</p>}
              {doc.location && <p className="text-sm text-muted-foreground">Location: {doc.location}</p>}
              <div className="mt-2">
                {doc.availability.length === 0 ? (
                  <p>No available slots.</p>
                ) : (
                  doc.availability.map(slot => (
                    <div key={slot._id} className="flex justify-between items-center border-b py-2">
                      <span>
                        {doc.user.name} - {new Date(slot.start).toLocaleString()} — {new Date(slot.end).toLocaleString()}
                      </span>
                      <Button
                        onClick={() => handleBookSlot(doc, slot)}
                      >
                        Book
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
};

export default FindDoctors;
