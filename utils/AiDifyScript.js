function concatenateAIScriptFields(fields) {
  const fieldMappings = [
    { key: "followupType", label: "随访类型是" },
    { key: "scriptTone", label: "话术语调是" },
    { key: "scriptLength", label: "话术长度是" },
    { key: "keyContent", label: "重点内容是" },
    { key: "supplementaryRequirements", label: "补充要求是" },
  ];

  const result = [];

  fieldMappings.forEach((mapping) => {
    const value = fields[mapping.key];
    // 检查字段是否有值（不为空、null、undefined或纯空格）
    if (value && typeof value === "string" && value.trim() !== "") {
      result.push(`${mapping.label}: ${value.trim()}`);
    }
  });

  return result.join(", ");
}

export default concatenateAIScriptFields;
