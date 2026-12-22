import { prisma } from "../db.js";

async function getOwnedAssignment(req, res) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: "Invalid assignment ID" });
    return null;
  }

  const assignment = await prisma.assignments.findUnique({
    where: { id }
  });

  if (!assignment) {
    res.status(404).json({ error: "Assignment not found" });
    return null;
  }

  if (assignment.user_id !== req.user.id) {
    res.status(403).json({ error: "Access denied" });
    return null;
  }

  return assignment;
}

export const addAssignment = async (req, res) => {
  const { user_id, title, description, course, date } = req.body;

  if (typeof title !== "string" || title.trim().length < 5) {
    return res.status(400).json({
      error: "Title doesn't match requirements"
    });
  }

  if (user_id !== undefined && Number(user_id) !== req.user.id) {
    return res.status(403).json({ error: "Access denied" });
  }

  try {
    await prisma.assignments.create({
      data: {
        user_id: req.user.id,
        title: title.trim(),
        description,
        class: course,
        dueDate: date
      }
    });

    res.status(201).json({
      success: "Assignment has been added!"
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Unable to create assignment" });
  }
};

export const getAssignmentList = async (req, res) => {
  const { user } = req.query;

  if (user !== undefined && Number(user) !== req.user.id) {
    return res.status(403).json({ error: "Access denied" });
  }

  try {
    const assignments = await prisma.assignments.findMany({
      where: {
        user_id: req.user.id
      }
    });

    res.status(200).json(assignments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Unable to retrieve assignments" });
  }
};

export const getAssignment = async (req, res) => {
  try {
    const assignment = await getOwnedAssignment(req, res);

    if (!assignment) return;

    res.status(200).json(assignment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Unable to retrieve assignment" });
  }
};

export const updateAssignment = async (req, res) => {
  const {
    title,
    description,
    course,
    date,
    status,
    visibility
  } = req.body;

  try {
    const assignment = await getOwnedAssignment(req, res);

    if (!assignment) return;

    if (typeof title !== "string" || title.trim().length < 5) {
      return res.status(400).json({
        error: "Title doesn't match requirements"
      });
    }

    const updated = await prisma.assignments.update({
      where: {
        id: assignment.id
      },
      data: {
        title: title.trim(),
        description,
        class: course,
        dueDate: date,
        status,
        visibility
      }
    });

    res.status(200).json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Unable to update assignment" });
  }
};

export const deleteAssignment = async (req, res) => {
  try {
    const assignment = await getOwnedAssignment(req, res);

    if (!assignment) return;

    const removed = await prisma.assignments.delete({
      where: {
        id: assignment.id
      }
    });

    res.status(200).json(removed);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Unable to delete assignment" });
  }
};