import { prisma } from "../db.js";

export const addAssignment = async (req, res) => {
  const { user_id, title, description, course, date } = req.body;
  if (typeof title !== "string" || !title.trim() || title < 5) {
    return res.status(400).json({ error: "Title doesn't match requirements" });
  }

  try {
    await prisma.assignments.create({
      data: {
            user_id: user_id, title: title.trim(), description: description, class: course, dueDate: date
          },
    });
    res.status(201).json({ success: "Assignment has been added!" });
  } catch (err) {
    console.error("Error: ", err);
    res.status(500).json({ error: err.message });
  }
}

export const getAssignmentList = async (req, res) => {
  const { user } = req.query;

  try {
    const assignment = await prisma.assignments.findMany({
      where: {
            user_id: Number(user),
          },
    });
    res.status(200).json(assignment);
  } catch (err) {
    console.error("Error: ", err);
    res.status(500).json({ error: err.message });
  }
}

export const getAssignment = async (req, res) => {
  const { id } = req.params;

  try {
    const assignment = await prisma.assignments.findUnique({
      where: {
            id: Number(id),
          },
    });
    if (!assignment) {
          return res.status(404).json({error: "Assignment not found", });
    }
    return res.status(200).json(assignment);
  } catch (err) {
    console.error("Error: ", err);
    res.status(500).json({ error: err.message });
  }
}

export const updateAssignment = async (req, res) => {
  const { id } = req.params;
  const { title, description, course, date, status, visibility } = req.body;

  if (!title?.trim()) {
    return res.status(400).json({ error: "Title doesn't match requirements" });
  }

  try {
    const update = await prisma.assignments.update({
      where: {
        id: Number(id),
      },
      data: {
        title: title.trim(),
        description: description,
        class: course,
        dueDate: date,
        status,
        visibility

      }
    });
    res.status(200).json(update);
  } catch (err) {
    console.error("Error: ", err);
    res.status(500).json({ error: err.message });
  }
}

export const deleteAssignment = async (req, res) => {
  const { id } = req.params;

  try {
    const remove = await prisma.assignments.delete({
      where: {
        id: Number(id),
      },
    });
    res.status(200).json(remove);
  } catch (err) {
    console.error("Error: ", err);
    res.status(500).json({ error: err.message });
  }
}
