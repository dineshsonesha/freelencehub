/**
 * AI Controller
 * Provides intelligent rule-based AI features:
 * - Proposal generation for developers
 * - Task recommendations for developers
 * - Dispute summarization for admins
 * - Task description assistance for clients
 */

const Task    = require('../models/Task');
const Proposal = require('../models/Proposal');
const Message = require('../models/Message');

// ─── Helper: random pick ────────────────────────────────────────────────────
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

class AIController {
  /**
   * POST /api/ai/generate-proposal
   * Body: { taskId, developerSkills (optional) }
   * Returns a ready-to-use proposal draft for a developer.
   */
  async generateProposal(req, res) {
    try {
      const { taskId, developerSkills = [] } = req.body;

      if (!taskId) {
        return res.status(400).json({ success: false, error: 'taskId is required' });
      }

      const task = await Task.findById(taskId);
      if (!task) {
        return res.status(404).json({ success: false, error: 'Task not found' });
      }

      // Suggest a competitive bid (90–110 % of budget)
      const minBid = Math.round(task.budget * 0.90);
      const maxBid = Math.round(task.budget * 1.10);
      const suggestedBid = Math.round(task.budget * (0.90 + Math.random() * 0.20));

      // Build matching-skills sentence
      const matchedSkills = task.techSkills?.filter(s =>
        developerSkills.some(ds => ds.toLowerCase().includes(s.toLowerCase()) ||
          s.toLowerCase().includes(ds.toLowerCase()))
      ) || [];

      const skillLine = matchedSkills.length
        ? `I have hands-on experience with ${matchedSkills.join(', ')}, which matches your requirements perfectly.`
        : `I have strong experience with ${task.techSkills?.slice(0, 3).join(', ') || 'the required technologies'} and related tools.`;

      const openings = [
        `I'm excited about your project "${task.title}" and believe I can deliver exceptional results.`,
        `Your project "${task.title}" aligns perfectly with my expertise and I'd love to bring it to life.`,
        `After carefully reviewing "${task.title}", I'm confident I'm the right developer for this project.`,
      ];

      const closings = [
        'I am available to start immediately and can deliver on time. Looking forward to discussing further!',
        'I maintain transparent communication throughout and ensure timely delivery. Let\'s connect!',
        'I\'d love to hop on a quick call to align on expectations and get started right away.',
      ];

      const coverLetter = `${pick(openings)}\n\n${skillLine}\n\nHere's my approach:\n• I will start with a detailed requirement analysis\n• Provide daily progress updates\n• Deliver clean, well-documented code\n• Offer ${task.duration} delivery with buffer for revisions\n\nI suggest a bid of ₹${suggestedBid.toLocaleString()} for the complete scope. This covers full implementation, testing, and one round of revisions.\n\n${pick(closings)}`;

      return res.json({
        success: true,
        data: {
          coverLetter,
          suggestedBid,
          bidRange: { min: minBid, max: maxBid },
          estimatedDuration: task.duration,
          matchedSkills,
        },
      });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  /**
   * POST /api/ai/recommend-tasks
   * Body: { skills (array), preferredBudget (optional), limit (optional) }
   * Returns top matched open tasks for a developer.
   */
  async recommendTasks(req, res) {
    try {
      const { skills = [], preferredBudget, limit = 10 } = req.body;

      // Fetch all open tasks
      const tasks = await Task.find({ status: 'OPEN' })
        .populate('clientId', 'name')
        .sort({ createdAt: -1 })
        .limit(100)
        .lean();

      if (tasks.length === 0) {
        return res.json({ success: true, data: [] });
      }

      // Score each task based on skill overlap + budget proximity
      const lowerSkills = skills.map(s => s.toLowerCase());

      const scored = tasks.map(task => {
        const taskSkills = (task.techSkills || []).map(s => s.toLowerCase());

        // Skill overlap score (0–10)
        const overlap = taskSkills.filter(ts =>
          lowerSkills.some(ds => ds.includes(ts) || ts.includes(ds))
        ).length;
        const skillScore = taskSkills.length > 0
          ? (overlap / taskSkills.length) * 10
          : 3; // neutral score for tasks without skill requirements

        // Budget score (0–5): higher budget = higher score, capped
        const budgetScore = Math.min((task.budget / 50000) * 5, 5);

        // Recency score (0–3): newer = higher
        const ageDays = (Date.now() - new Date(task.createdAt)) / (1000 * 60 * 60 * 24);
        const recencyScore = Math.max(3 - ageDays / 10, 0);

        return {
          ...task,
          _score: skillScore + budgetScore + recencyScore,
          matchedSkills: taskSkills.filter(ts =>
            lowerSkills.some(ds => ds.includes(ts) || ts.includes(ds))
          ),
        };
      });

      // Sort by score descending, take top N
      scored.sort((a, b) => b._score - a._score);
      const results = scored.slice(0, limit).map(({ _score, ...task }) => task);

      return res.json({ success: true, data: results });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  /**
   * POST /api/ai/summarize-dispute
   * Body: { taskId }
   * Returns an AI-generated dispute summary for admin.
   */
  async summarizeDispute(req, res) {
    try {
      const { taskId } = req.body;
      if (!taskId) {
        return res.status(400).json({ success: false, error: 'taskId is required' });
      }

      // Fetch task and related messages
      const [task, messages] = await Promise.all([
        Task.findById(taskId)
          .populate('clientId', 'name email')
          .populate('developerId', 'name email')
          .lean(),
        Message.find({ taskId })
          .populate('senderId', 'name role')
          .sort({ createdAt: 1 })
          .lean(),
      ]);

      if (!task) {
        return res.status(404).json({ success: false, error: 'Task not found' });
      }

      const clientName    = task.clientId?.name   || 'Client';
      const devName       = task.developerId?.name || 'Developer';
      const msgCount      = messages.length;
      const clientMsgs    = messages.filter(m => m.senderId?.role === 'CLIENT').length;
      const devMsgs       = messages.filter(m => m.senderId?.role === 'DEVELOPER').length;

      // Detect tone keywords in messages
      const allText = messages.map(m => m.content || '').join(' ').toLowerCase();
      const issueKeywords = ['not working', 'wrong', 'incomplete', "didn't", 'problem',
        'issue', 'bug', 'error', 'broken', 'refund', 'unhappy', 'late', 'delay'];
      const positiveKeywords = ['done', 'completed', 'great', 'good', 'thanks', 'delivered', 'perfect'];

      const detectedIssues  = issueKeywords.filter(k => allText.includes(k));
      const detectedPositive = positiveKeywords.filter(k => allText.includes(k));

      const sentiment = detectedIssues.length > detectedPositive.length
        ? 'hostile'
        : detectedPositive.length > detectedIssues.length
          ? 'constructive'
          : 'neutral';

      const recommendations = [];
      if (detectedIssues.includes('incomplete') || detectedIssues.includes('not working')) {
        recommendations.push('Request developer to provide a deliverables checklist');
      }
      if (detectedIssues.includes('refund')) {
        recommendations.push('Consider partial refund proportional to completed work');
      }
      if (detectedIssues.includes('late') || detectedIssues.includes('delay')) {
        recommendations.push('Review agreed timeline and set firm deadline with penalties');
      }
      if (recommendations.length === 0) {
        recommendations.push('Facilitate a structured discussion between both parties');
        recommendations.push('Request deliverable proof from the developer');
        recommendations.push('Set a 48-hour resolution deadline');
      }

      const summary = {
        taskTitle:       task.title,
        budget:          task.budget,
        taskStatus:      task.status,
        parties: {
          client:    { name: clientName,  email: task.clientId?.email },
          developer: { name: devName,     email: task.developerId?.email },
        },
        communication: {
          totalMessages:     msgCount,
          clientMessages:    clientMsgs,
          developerMessages: devMsgs,
          conversationTone:  sentiment,
        },
        detectedIssues:  detectedIssues.length > 0 ? detectedIssues : ['No explicit issues detected in messages'],
        aiRecommendations: recommendations,
        suggestedResolution: sentiment === 'hostile'
          ? `Both parties appear to have significant disagreements. Recommend an immediate admin-mediated call to clarify deliverables. Consider escrow split if no resolution is reached within 72 hours.`
          : `The dispute appears to stem from a misunderstanding of scope. Recommend reviewing the original task requirements together and agreeing on what constitutes completion.`,
      };

      return res.json({ success: true, data: summary });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  /**
   * POST /api/ai/improve-task
   * Body: { title, description, budget, duration, techSkills }
   * Returns an improved task description to help clients write better job posts.
   */
  async improveTask(req, res) {
    try {
      const { title, description, budget, duration, techSkills = [] } = req.body;
      if (!title || !description) {
        return res.status(400).json({ success: false, error: 'title and description are required' });
      }

      // Build improved description
      const techLine = techSkills.length
        ? `\n\n**Required Technologies:** ${techSkills.join(', ')}`
        : '';

      const improvedDescription = `## Project Overview\n${description}\n\n## What I Need\n- Complete implementation as described above\n- Clean, well-documented code\n- Testing and bug fixes included\n- Regular progress updates${techLine}\n\n## Deliverables\n- Fully functional application\n- Source code with documentation\n- Deployment instructions\n- Post-delivery support for 7 days\n\n## Timeline\nExpected delivery: ${duration || 'To be discussed'}\n\n## Budget\nBudget: ₹${budget?.toLocaleString() || 'Negotiable'} (Fixed price)`;

      const suggestions = [];
      if (description.length < 100) suggestions.push('Add more detail about specific features and functionalities required');
      if (!techSkills.length) suggestions.push('Specify required technologies to attract the right developers');
      if (!budget) suggestions.push('Set a clear budget to receive more accurate proposals');
      if (!duration) suggestions.push('Add an expected timeline to help developers plan');
      if (description.split(' ').length < 30) suggestions.push('Include acceptance criteria — what "done" looks like');

      return res.json({
        success: true,
        data: {
          improvedTitle: title.charAt(0).toUpperCase() + title.slice(1),
          improvedDescription,
          suggestions,
          estimatedProposals: Math.floor(5 + (budget || 10000) / 5000),
        },
      });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  }
}

module.exports = new AIController();
