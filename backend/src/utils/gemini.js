const { GoogleGenerativeAI } = require('@google/generative-ai');

// Use v1beta API version — required for gemini-2.0-flash and newer models
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY, {
  apiVersion: 'v1beta',
});



/**
 * Build a structured prompt for crop module generation.
 */
function buildPrompt(cropName) {
  return `You are an expert agricultural advisor for Indian farmers.
Generate a structured farming curriculum for growing ${cropName} in India.
Create exactly 8 practical modules. Each module = one real farming phase.

IMPORTANT: Return ONLY raw JSON — no markdown, no code fences, no extra text.

Use this exact JSON structure:
{
  "modules": [
    {
      "title": "Module Title",
      "objective": "What the farmer will learn and achieve in this module",
      "duration": "X days",
      "description": "Detailed step-by-step instructions (minimum 150 words, beginner-friendly, practical, specific to ${cropName})",
      "materials": ["material1", "material2", "material3"],
      "wateringInstructions": "Detailed watering schedule and method for ${cropName}",
      "soilInstructions": "Soil preparation and maintenance specific to ${cropName}",
      "commonMistakes": ["mistake1", "mistake2", "mistake3"],
      "youtubeLinks": [
        {
          "title": "Specific descriptive title of the video",
          "url": "https://youtu.be/REAL_VIDEO_ID"
        }
      ],
      "tasks": [
        { "id": "task_1_1", "description": "Specific physical task the farmer must DO in real world", "completed": false },
        { "id": "task_1_2", "description": "Another specific physical task", "completed": false },
        { "id": "task_1_3", "description": "Third specific physical task", "completed": false },
        { "id": "task_1_4", "description": "Fourth specific physical task", "completed": false }
      ]
    }
  ]
}

YOUTUBE VIDEO RULES (CRITICAL):
- Provide REAL, SPECIFIC YouTube video IDs — not search URLs.
- The URL format MUST be: https://youtu.be/VIDEO_ID (e.g., https://youtu.be/dQw4w9WgXcQ)
- Choose videos that are genuinely relevant to that exact farming phase and ${cropName} in India.
- Example real farming videos you can reference: Krishi Jagran, DD Kisan, ICAR channels, Farmers TV India.
- DO NOT use https://www.youtube.com/results?search_query=... — only direct video links.

The 8 modules MUST cover these phases in order:
1. Land Preparation and Soil Testing
2. Seed Selection and Treatment
3. Sowing and Planting
4. Irrigation Setup
5. Fertilizer and Nutrient Management
6. Pest and Disease Control
7. Growth Monitoring and Pruning
8. Harvesting and Post-Harvest

Rules:
- Each module must have EXACTLY 4 tasks with unique IDs (format: task_N_M where N=module number, M=task number)
- All content must be specific to ${cropName} farming in Indian conditions
- Use simple language a beginner farmer can understand
- Tasks must be real physical actions (not reading or watching videos)
- Tasks must be ordered sequentially — task_N_2 should only make sense after task_N_1 is done`;
}

/**
 * Generate crop farming modules using Gemini AI.
 * Cascades across multiple models on quota/rate-limit errors.
 */
const generateCropModules = async (cropName) => {
  // Model cascade: tries each in order when quota is hit
  const MODEL_CASCADE = [
    'gemini-2.5-flash',
    'gemini-2.0-flash',
    'gemini-2.0-flash-lite',
    'gemini-1.5-flash',
  ];

  const prompt = buildPrompt(cropName);
  let lastError;

  for (const modelName of MODEL_CASCADE) {
    const model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: { temperature: 0.7, topK: 40, topP: 0.95, maxOutputTokens: 8192 },
    });

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        console.log(`🌱 [${modelName}] attempt ${attempt}/3 for: ${cropName}`);

        const result = await model.generateContent(prompt);
        const text = result.response.text();

        if (!text || text.trim().length === 0) {
          throw new Error('Empty response from Gemini');
        }

        const parsed = extractJSON(text);

        if (!parsed.modules || !Array.isArray(parsed.modules) || parsed.modules.length === 0) {
          throw new Error(`Invalid module structure: got ${JSON.stringify(Object.keys(parsed))}`);
        }

        // Normalize and enrich each module
        const modules = parsed.modules.slice(0, 8).map((mod, index) => {
          // Ensure tasks array exists and has proper structure
          const rawTasks = Array.isArray(mod.tasks) ? mod.tasks : [];
          const tasks = rawTasks.map((task, taskIdx) => ({
            id: task.id || `task_${index + 1}_${taskIdx + 1}`,
            description: task.description || `Complete task ${taskIdx + 1} for module ${index + 1}`,
            completed: false,
            completedAt: null,
          }));

          // Ensure at least 4 tasks per module
          while (tasks.length < 4) {
            tasks.push({
              id: `task_${index + 1}_${tasks.length + 1}`,
              description: `Perform required farming step ${tasks.length + 1} for ${mod.title || 'this module'}`,
              completed: false,
              completedAt: null,
            });
          }

          return {
            moduleNumber: index + 1,
            title: mod.title || `Module ${index + 1}`,
            objective: mod.objective || '',
            duration: mod.duration || '3 days',
            description: mod.description || '',
            materials: Array.isArray(mod.materials) ? mod.materials : [],
            wateringInstructions: mod.wateringInstructions || '',
            soilInstructions: mod.soilInstructions || '',
            commonMistakes: Array.isArray(mod.commonMistakes) ? mod.commonMistakes : [],
            youtubeLinks: Array.isArray(mod.youtubeLinks) ? mod.youtubeLinks : [],
            tasks,
            status: index === 0 ? 'unlocked' : 'locked',
            proof: null,
            proofPublicId: null,
            proofType: null,
            proofStatus: 'none',
            completedAt: null,
          };
        });

        // If fewer than 8 modules returned, pad with generic ones
        while (modules.length < 8) {
          const idx = modules.length;
          const phaseNames = [
            'Land Preparation', 'Seed Selection', 'Sowing',
            'Irrigation', 'Fertilization', 'Pest Control',
            'Monitoring', 'Harvesting',
          ];
          modules.push({
            moduleNumber: idx + 1,
            title: `${phaseNames[idx] || 'Module ' + (idx + 1)}: ${cropName}`,
            objective: `Complete ${phaseNames[idx] || 'this'} phase for ${cropName} farming`,
            duration: '3 days',
            description: `Follow standard ${phaseNames[idx]} practices for ${cropName} cultivation in Indian conditions.`,
            materials: ['standard farming tools', 'crop-specific inputs'],
            wateringInstructions: 'Water as per crop requirement and weather conditions.',
            soilInstructions: 'Maintain optimal soil moisture and nutrients.',
            commonMistakes: ['Over-watering', 'Poor timing', 'Wrong inputs'],
            youtubeLinks: [{ title: `${cropName} ${phaseNames[idx]} tutorial`, url: `https://www.youtube.com/results?search_query=${encodeURIComponent(cropName + ' ' + (phaseNames[idx] || 'farming'))}` }],
            tasks: Array.from({ length: 4 }, (_, t) => ({
              id: `task_${idx + 1}_${t + 1}`,
              description: `Complete step ${t + 1} of ${phaseNames[idx] || 'this module'} for ${cropName}`,
              completed: false,
              completedAt: null,
            })),
            status: 'locked',
            proof: null,
            proofPublicId: null,
            proofType: null,
            proofStatus: 'none',
            completedAt: null,
          });
        }

        console.log(`✅ [${modelName}] Generated ${modules.length} modules for ${cropName}`);
        return modules;

      } catch (error) {
        lastError = error;
        const errMsg = error.message || '';
        console.error(`❌ [${modelName}] attempt ${attempt} failed:`, errMsg.slice(0, 120));

        // On quota/billing errors — break inner loop, try next model immediately
        const isQuota = errMsg.includes('quota') || errMsg.includes('429') ||
          errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('exceeded');
        if (isQuota) {
          console.log(`⚡ Quota hit on ${modelName}, trying next model...`);
          break; // exit inner attempt loop, cascade to next model
        }

        if (attempt < 3) {
          // Rate-limit: parse retry delay
          let waitMs = 3000;
          const retryMatch = errMsg.match(/retryDelay[^0-9]*(\d+(?:\.\d+)?)s/);
          if (retryMatch) {
            const waitSec = Math.ceil(parseFloat(retryMatch[1])) + 3;
            waitMs = waitSec * 1000;
            console.log(`⏳ Rate limited — waiting ${waitSec}s before retry...`);
          } else {
            console.log(`⏳ Waiting 3s before retry...`);
          }
          await new Promise((r) => setTimeout(r, waitMs));
        }
      }
    }
  }

  throw new Error(`All Gemini models failed. Last error: ${lastError?.message}`);
};

module.exports = { generateCropModules };

