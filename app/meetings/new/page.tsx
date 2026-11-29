import { NewMeetingForm } from '@/components/new-meeting-form';
import { isDemo } from '@/lib/demo';

export const dynamic = 'force-dynamic';
export default function NewMeeting() { return <NewMeetingForm demo={isDemo()} />; }
