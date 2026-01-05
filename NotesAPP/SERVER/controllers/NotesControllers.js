import Note from "../models/notesModels.js";

export const createNotes = async (req, res) => {
  try {
    const { title, content, tag } = req.body;

    const { userId } = req.user;

    if (!title || !content) {
      return res
        .status(400)
        .json({ success: false, message: "Title and content are required" });
    }

    if (title.length < 3) {
      return res.status(400).json({
        success: false,
        message: "Title should be above 3 characters",
      });
    }

    if (content.length < 7) {
      return res.status(400).json({
        success: false,
        message: "Content should be above 7 characters",
      });
    }

    const notes = new Note({ title, content, tag: tag || [], userId: userId });
    await notes.save();

    res.status(201).json({
      success: true,
      message: "Note created successfully",
      data: notes,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllNotes = async (req, res) => {
  try {
    let pageNum = Number(req.query.page) || 1;

    const limit = 10;
    const { userId } = req.user;
    const skip = (pageNum - 1) * limit;

    const search=req.query.search || "";

    const query={
      userId,$or :[
        {title:{$regex:search,$options:"i"}},{content:{$regex:search,$options:"i"}}
      ]
    }

    const totalNotes = await Note.countDocuments(query);

    const notes = await Note.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    if (notes.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No notes found",
      });
    }

    res.status(200).json({
      success: true,
      page: pageNum,
      count: notes.length,
      totalNotes, // send total count to frontend
      totalPages: Math.ceil(totalNotes / limit), // optional for frontend pagination
      data: notes,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getSingleNote = async (req, res) => {
  try {
    const id = req.params.id;

    const { userId } = req.user;

    const note = await Note.findOne({ _id: id, userId });

    if (!note) {
      return res
        .status(404)
        .json({ success: false, message: " Note not found" });
    }

    res.status(200).json({
      success: true,
      data: note,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const modifyNotes = async (req, res) => {
  const { id } = req.params;
  const { title, content, tag } = req.body;
  const { userId } = req.user;

  try {
    const updatedNote = await Note.findOneAndUpdate(
      { _id: id, userId },
      { title, content, tag },
      { new: true, runValidators: true }
    );
    if (!updatedNote) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }
    res.status(200).json({
      success: true,
      message: "Note updated successfully",
      data: updatedNote,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteNotes = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;

    const deletedNote = await Note.findOneAndDelete({
      _id: id,
      userId,
    });
    if (!deletedNote) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Note deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};




