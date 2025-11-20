import React, { useEffect } from "react";
import { useParams, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { getResumeData, getPublicResumeData, generatePdfForResume } from "@/Services/resumeAPI";
import ResumePreview from "../../edit-resume/components/PreviewPage";
import { useDispatch } from "react-redux";
import { addResumeData } from "@/features/resume/resumeFeatures";
import { toast } from "sonner";

function ViewResume() {
  const { resume_id } = useParams();
  const dispatch = useDispatch();
  const location = useLocation();

  useEffect(() => {
    const fetchResumeInfo = async () => {
      try {
        const isPublic =
          location.pathname.startsWith("/view-resume/") ||
          location.pathname.startsWith("/resume/");
        const response = isPublic
          ? await getPublicResumeData(resume_id)
          : await getResumeData(resume_id);

        const resumeData = response?.data || response;
        dispatch(addResumeData(resumeData));
      } catch (error) {
        console.error("Error fetching resume:", error);
      }
    };

    if (resume_id) fetchResumeInfo();
  }, [resume_id, location.pathname, dispatch]);

  const HandlePrint = () => {
    window.print();
  };

  const [generating, setGenerating] = React.useState(false);

  const handleDownloadPdf = async () => {
    try {
      setGenerating(true);
      const resp = await generatePdfForResume(resume_id);
      const url = resp?.data?.url || resp?.url;

      if (!url) {
        toast("Could not generate PDF");
        return;
      }

      const fileResp = await fetch(url);
      if (!fileResp.ok) throw new Error("Failed to fetch generated PDF");

      const blob = await fileResp.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `resume-${resume_id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);

      toast("Download started");
    } catch (err) {
      console.error("Error generating/downloading PDF:", err);
      toast("Failed to generate/download PDF");
    } finally {
      setGenerating(false);
    }
  };

  const handleShareClick = async () => {
    try {
      const shareUrl = (window?.location?.origin || "") + "/view-resume/" + resume_id;

      const shareData = {
        title: "My Resume",
        text: "Check out my resume",
        url: shareUrl,
      };

      if (navigator.share) {
        await navigator.share(shareData);
        toast("Resume Shared Successfully");
        return;
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        toast("Share link copied to clipboard");
        return;
      }

      window.open(shareUrl, "_blank");
      toast("Opened share link in new tab");
    } catch (err) {
      console.error("Share failed:", err);
      toast("Could not share resume");
    }
  };

  return (
    <>
      <div className="flex flex-col justify-center items-center">
        
        {/* Hide header/buttons on shared public view */}
        {!(
          location.pathname.startsWith("/view-resume/") ||
          location.pathname.startsWith("/resume/")
        ) && (
          <div id="noPrint">
            <div className="my-10 mx-10 md:mx-20 lg:mx-36">
              <h2 className="text-center text-2xl font-medium">
                Congrats! Your Ultimate AI generated Resume is ready!
              </h2>
              <p className="text-center text-gray-400">
                Now you can download your resume or share your unique resume URL.
              </p>

              <div className="flex justify-between px-44 my-10">
                {/* Removed the Download Button */}
                <div className="flex gap-2">
                  <Button onClick={HandlePrint}>Print</Button>
                  <Button onClick={handleShareClick}>Share</Button>
                  <Button onClick={handleDownloadPdf} disabled={generating}>
                    {generating ? "Generating..." : "Download PDF"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div
          className="bg-white rounded-lg p-8 print-area"
          style={{ width: "210mm", height: "297mm" }}
        >
          <div className="print">
            <ResumePreview />
          </div>
        </div>
      </div>
    </>
  );
}

export default ViewResume;
