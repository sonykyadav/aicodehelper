"use client";
import { useState } from "react";

export default function AICodeHelper() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const analyzeCode = () => {
    if (!code) return;
    setIsLoading(true);

    fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.NEXT_PUBLIC_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-5-nano",
        messages: [
          {
            role: "system",
            content: "You are a code reviewer.",
          },
          {
            role: "user",
            content: code,
          },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "code_helper_output",
            schema: {
              type: "object",
              properties: {
                explanation: {
                  type: "string",
                  description: "Explain the code simply",
                },
                issues: {
                  type: "array",
                  items: { type: "string" },
                  description: "Problems in the code",
                },
                improvedCode: {
                  type: "string",
                  description: "Better version of the code",
                },
              },
              required: ["explanation", "issues", "improvedCode"],
            },
          },
        },
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        const parsed = JSON.parse(data.choices[0].message.content);
        console.log(data);
        setResult(parsed);
        setIsLoading(false);
      })
      .catch(() => {
        setIsLoading(false);
      });
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6">
      <div className="bg-gray-800 p-8 rounded-2xl w-full max-w-2xl shadow-xl">
        <h1 className="text-3xl font-bold text-cyan-400 mb-4 text-center">
          AI Code Helper
        </h1>

        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Paste your code here..."
          className="w-full h-40 p-4 rounded-xl bg-gray-900 text-white mb-4"
        />

        <button
          onClick={analyzeCode}
          className="w-full py-3 bg-cyan-500 hover:bg-cyan-600 rounded-xl font-semibold text-red-600"
        >
          Analyze Code
        </button>

        {isLoading && (
          <p className="text-cyan-400 mt-4 text-center animate-pulse">
            Analyzing code...
          </p>
        )}

        {result && (
          <div className="mt-6 space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-green-400">
                Explanation
              </h2>
              <p className="text-gray-200">{result.explanation}</p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-red-400">Issues</h2>
              <ul className="list-disc ml-6 text-gray-200">
                {result.issues.map((issue, i) => (
                  <li key={i}>{issue}</li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-blue-400">
                Improved Code
              </h2>
              <pre className="bg-gray-900 p-4 rounded-xl text-white overflow-x-auto">
                {result.improvedCode}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
