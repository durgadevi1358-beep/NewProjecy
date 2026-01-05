import express from "express"
import auth from "../middleware/auth.js"
import { createNotes,getAllNotes,getSingleNote,modifyNotes,deleteNotes } from "../controllers/NotesControllers.js"

const notesRouter=express.Router()

notesRouter.post("/add-note",auth,createNotes)
notesRouter.get("/get-all-notes",auth,getAllNotes)
notesRouter.get("/get-note/:id",auth,getSingleNote)
notesRouter.put("/update-note/:id",auth,modifyNotes)
notesRouter.delete("/remove-note/:id",auth,deleteNotes)

export default notesRouter




