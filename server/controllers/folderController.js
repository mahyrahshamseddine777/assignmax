import { prisma } from "../db.js";

export const addFolder = async (req, res) => {
  const { user_id, title, description } = req.body;
  if (typeof title !== "string" || title.trim().length < 5) {
    return res.status(400).json({ error: "Title doesn't meet requirements" });
  }

  try {
    await prisma.folders.create({
      data: {
            user_id: user_id, title: title.trim(), description: description
          },
    });
    res.status(201).json({ success: "Folder has been added" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}

export const getFolderList = async (req, res) => {
  const { user } = req.query;

  try {
    const folder = await prisma.folders.findMany({
      where: {
            user_id: Number(user),
          },
    });
    res.status(200).json(folder);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}

export const getFolder = async (req, res) => {
  const { id } = req.params;

  try {
    const folder = await prisma.folders.findUnique({
      where: {
            id: Number(id),
          },
    });
    res.status(200).json(folder);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}

export const updateFolder = async (req, res) => {
  const { id } = req.params;
  const { title, description, visibility } = req.body;

  if (!title?.trim()) {
    return res.status(400).json({ error: "Title doesn't match requirements" });
  }

  try {
    const update = await prisma.folders.update({
      where: {
        id: Number(id),
      },
      data: {
        title: title.trim(),
        description: description,
        visibility

      }
    });
    res.status(200).json(update);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}

export const deleteFolder = async (req, res) => {
  const { id } = req.params;

  try {
    const remove = await prisma.folders.delete({
      where: {
        id: Number(id),
      },
    });
    res.status(200).json(remove);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}

export const addFolderItems = async (req, res) => {
  const { assignment_id, folder_id } = req.body;

  try {
    const item = await prisma.folder_items.upsert({
      where: {
        assignment_id: Number(assignment_id),
      },
      update: {
        folder_id: Number(folder_id),
      },
      create: {
        assignment_id: Number(assignment_id),
        folder_id: Number(folder_id),
      },
    });
    res.status(200).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}

export const getFolderItems = async (req, res) => {
  const { folder_id } = req.query;

  try {
    const item = await prisma.folder_items.findMany({
      where: {
        folder_id: Number(folder_id),
      },
      include: {
        assignment: true,
      }
    });
    res.status(200).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}

export const getAssignmentFolder = async (req, res) => {
  const { assignment_id } = req.query;

  try {
    const assignment = await prisma.folder_items.findUnique({
      where: {
        assignment_id: Number(assignment_id),
      }
    });
    res.status(200).json(assignment)
  } catch (err) {
    console.error(err);
    res.status(500).json({error: err.message})
  }
}
