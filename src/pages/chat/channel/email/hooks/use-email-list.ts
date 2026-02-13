import { toast } from 'sonner';
import { useEffect } from 'react';

// ----------------------------------------------------------------------

interface UseEmailListParams {
  emailListData: any[];
  scrollContainerRef: React.RefObject<HTMLDivElement>;
  loading: boolean;
  isSendEmailLoading: boolean;
  getMediaUrl: any;
}

export function useEmailList({
  emailListData,
  scrollContainerRef,
  loading,
  isSendEmailLoading,
  getMediaUrl,
}: UseEmailListParams) {
  // Preserve scroll position when loading more emails
  useEffect(() => {
    if (!loading && scrollContainerRef.current) {
      const previousScrollHeight = scrollContainerRef.current.scrollHeight;

      requestAnimationFrame(() => {
        if (scrollContainerRef.current) {
          const newScrollHeight = scrollContainerRef.current.scrollHeight;
          scrollContainerRef.current.scrollTop += newScrollHeight - previousScrollHeight;
        }
      });
    }
  }, [emailListData, loading, scrollContainerRef]);

  // Auto-scroll when sending email
  useEffect(() => {
    if (isSendEmailLoading && scrollContainerRef.current) {
      const scrollContainer = scrollContainerRef.current;

      requestAnimationFrame(() => {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      });
    }
  }, [isSendEmailLoading, scrollContainerRef]);

  // Initial scroll to bottom
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, []);

  const handleFileDownload = async (fileUrl: string) => {
    try {
      const fileurl = await getMediaUrl({ fileName: fileUrl });

      if (fileurl?.data) {
        const fileName = fileUrl.split('/').pop() || 'download';
        const encodedFileName = encodeURIComponent(fileName);
        const downloadUrl = `${fileurl.data}${
          fileurl.data.includes('?') ? '&' : '?'
        }response-content-disposition=attachment%3B%20filename%3D${encodedFileName}`;

        // Open a new background tab and inject a script to download and close
        const newTab = window.open('', '_blank');
        if (newTab) {
          const htmlContent = `
            <html>
              <body>
                <a href="${downloadUrl}" download style="display:none" id="dl"></a>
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
    } catch (error) {
      console.error('Error downloading the file:', error);
      toast.error('Error downloading the file. Please try again later.');
    }
  };

  return {
    handleFileDownload,
  };
}
