import { Toaster } from 'sonner';

export default function ToasterWrapper() {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        style: {
          borderRadius: '1rem',
          border: '1px solid #E8E0D4',
        },
      }}
    />
  );
}
