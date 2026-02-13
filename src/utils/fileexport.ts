import { toast } from 'sonner';

export const handleFileDownload = async (fileUrl: string) => {
  try {
    if (fileUrl) {
      const newTab = window.open('', '_blank');
      if (newTab) {
        const htmlContent = `
              <html>
                <body>
                  <a href="${fileUrl}" download style="display:none" id="dl"></a>
                  <script>
                    document.getElementById('dl').click();
                    setTimeout(() => window.close(), 1000);
                  </script>
                </body>
              </html>
            `;
        newTab.document.write(htmlContent);
        newTab.document.close();
      } else {
        toast.error('Popup blocked! Please allow popups for this site.');
      }
    }
  } catch (err) {
    console.error('Error downloading the file:', err);
    toast.error('Error downloading the file. Please try again later.');
  }
};
