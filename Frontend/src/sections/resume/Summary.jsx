import React, { useState } from "react";
import { Sparkles, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useDispatch } from "react-redux";
import { addResumeData } from "@/features/resume/resumeFeatures";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { AIChatSession } from "@/Services/AiModel";
import { updateThisResume } from "@/Services/resumeAPI";

function Summary({ resumeInfo, enanbledNext, enanbledPrev }) {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(resumeInfo?.summary || "");
  const [aiGeneratedSummeryList, setAiGenerateSummeryList] = useState(null);
  const { resume_id } = useParams();

  const handleInputChange = (e) => {
    enanbledNext(false);
    enanbledPrev(false);
    dispatch(
      addResumeData({
        ...resumeInfo,
        [e.target.name]: e.target.value,
      })
    );
    setSummary(e.target.value);
  };

  const onSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (!resume_id) {
        toast("Missing resume id");
        return;
      }
      const payload = { data: { summary } };
      await updateThisResume(resume_id, payload);
      toast("Resume Updated");
      enanbledNext(true);
      enanbledPrev(true);
    } catch (error) {
      console.error(error);
      toast("Error updating resume");
    } finally {
      setLoading(false);
    }
  };

  const setSummery = (newSummary) => {
    dispatch(
      addResumeData({
        ...resumeInfo,
        summary: newSummary,
      })
    );
    setSummary(newSummary);
  };

  // ✅ Patched version
  const GenerateSummeryFromAI = async () => {
    setLoading(true);
    try {
      if (!resumeInfo?.jobTitle) {
        toast("Please add Job Title first.");
        return;
      }

      // Strong prompt that forces strict JSON output
      const PROMPT = `
Return a JSON array of exactly 3 items. Each item must have:
- "experience_level": one of ["Fresher","Mid Level","Experienced"]
- "summary": a 3-4 line professional resume summary tailored to the Job Title

Job Title: ${resumeInfo.jobTitle}

Example format:
[
  {"experience_level":"Fresher","summary":"..."},
  {"experience_level":"Mid Level","summary":"..."},
  {"experience_level":"Experienced","summary":"..."}
]
Only return the JSON. No extra text.
`;

      const result = await AIChatSession.sendMessage(PROMPT);

      // IMPORTANT: await the text before parsing
      const text = await result.response.text();

      // Be resilient if the model ever adds stray prose
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        const match = text.match(/\[[\s\S]*\]|\{[\s\S]*\}/);
        if (!match) throw new Error("AI returned non-JSON content");
        data = JSON.parse(match[0]);
      }

      // Normalize to the keys your UI expects
      const normalized = Array.isArray(data)
        ? data.map((x) => ({
            experience_level:
              x.experience_level || x.level || x.experienceLevel || "",
            // Also map "summery" -> "summary" if model misspells
            summary: x.summary || x.summery || "",
          }))
        : [];

      setAiGenerateSummeryList(normalized);
      toast("Summary suggestions generated");
    } catch (error) {
      console.error(error);
      toast(error.message || "AI request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="p-5 shadow-lg rounded-lg border-t-primary border-t-4 mt-10">
        <h2 className="font-bold text-lg">Summary</h2>
        <p>Add a concise summary tailored to your job title.</p>

        <form className="mt-7" onSubmit={onSave}>
          <div className="flex justify-between items-end">
            <label className="font-medium">Add Summary</label>
            <Button
              variant="outline"
              onClick={GenerateSummeryFromAI}
              type="button"
              size="sm"
              className="border-primary text-primary flex gap-2"
              disabled={loading}
            >
              <Sparkles className="h-4 w-4" /> Generate from AI
            </Button>
          </div>

          <Textarea
            name="summary"
            className="mt-5"
            required
            value={summary ?? ""}
            onChange={handleInputChange}
            placeholder="Write a 3–4 line professional summary…"
          />

          <div className="mt-2 flex justify-end">
            <Button type="submit" disabled={loading}>
              {loading ? <LoaderCircle className="animate-spin" /> : "Save"}
            </Button>
          </div>
        </form>
      </div>

      {aiGeneratedSummeryList && (
        <div className="my-5">
          <h2 className="font-bold text-lg">Suggestions</h2>
          {aiGeneratedSummeryList.map((item, index) => (
            <div
              key={index}
              onClick={() => {
                enanbledNext(false);
                enanbledPrev(false);
                setSummery(item.summary);
              }}
              className="p-5 shadow-lg my-4 rounded-lg cursor-pointer hover:bg-accent/40 transition-colors"
            >
              <h3 className="font-bold my-1 text-primary">
                Level: {item.experience_level || "—"}
              </h3>
              <p>{item.summary || "No summary provided."}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Summary;
