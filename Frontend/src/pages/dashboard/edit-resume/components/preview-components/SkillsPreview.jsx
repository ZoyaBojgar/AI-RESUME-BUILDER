import React from "react";

function SkillsPreview({ resumeInfo }) {
  return (
    <div className="my-6">
      {resumeInfo?.skills.length > 0 && (
        <div>
          <h2
            className="text-center font-bold text-sm mb-2"
            style={{
              color: resumeInfo?.themeColor,
            }}
          >
            Skills
          </h2>
          <hr
            style={{
              borderColor: resumeInfo?.themeColor,
            }}
          />
        </div>
      )}

      <div className="flex flex-wrap gap-2 my-4">
        {resumeInfo?.skills.map((skill, index) => (
          skill.name && (
            <span
              key={index}
              className="text-xs px-2 py-1 bg-gray-200 rounded"
              style={{ backgroundColor: "#f3f3f3" }}
            >
              {skill.name}
            </span>
          )
        ))}
      </div>
    </div>
  );
}

export default SkillsPreview;
