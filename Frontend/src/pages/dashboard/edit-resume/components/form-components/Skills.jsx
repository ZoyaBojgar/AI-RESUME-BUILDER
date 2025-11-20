import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoaderCircle } from "lucide-react";
import { useDispatch } from "react-redux";
import { addResumeData } from "@/features/resume/resumeFeatures";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { updateThisResume } from "@/Services/resumeAPI";

function Skills({ resumeInfo, enanbledNext }) {
  const [loading, setLoading] = React.useState(false);
  const [skillsList, setSkillsList] = React.useState(
    resumeInfo?.skills || [{ name: "" }]
  );
  const dispatch = useDispatch();
  const { resume_id } = useParams();

  useEffect(() => {
    dispatch(addResumeData({ ...resumeInfo, skills: skillsList }));
  }, [skillsList]);

  const AddNewSkills = () => {
    setSkillsList([...skillsList, { name: "" }]);
  };

  const RemoveSkills = () => {
    setSkillsList(skillsList.slice(0, -1));
  };

  const handleChange = (index, value) => {
    const newList = skillsList.map((item, i) =>
      i === index ? { ...item, name: value } : item
    );
    setSkillsList(newList);
  };

  const onSave = () => {
    setLoading(true);
    const data = { data: { skills: skillsList } };

    if (resume_id) {
      updateThisResume(resume_id, data)
        .then(() => toast("Resume Updated", "success"))
        .catch((error) => toast("Error updating resume", `${error.message}`))
        .finally(() => setLoading(false));
    }
  };

  return (
    <div className="p-5 shadow-lg rounded-lg border-t-primary border-t-4 mt-10">
      <h2 className="font-bold text-lg">Skills</h2>
      <p>Add Your top professional key skills</p>

      <div className="flex flex-col gap-2 mt-3">
        {skillsList.map((item, index) => (
          <Input
            key={index}
            className="w-full"
            value={item.name}
            placeholder="Enter your skill"
            onChange={(e) => handleChange(index, e.target.value)}
          />
        ))}
      </div>

      <div className="flex justify-between mt-4">
        <div className="flex gap-2">
          <Button variant="outline" onClick={AddNewSkills} className="text-primary">
            + Add More Skill
          </Button>
          <Button variant="outline" onClick={RemoveSkills} className="text-primary">
            - Remove
          </Button>
        </div>
        <Button disabled={loading} onClick={onSave}>
          {loading ? <LoaderCircle className="animate-spin" /> : "Save"}
        </Button>
      </div>
    </div>
  );
}

export default Skills;
