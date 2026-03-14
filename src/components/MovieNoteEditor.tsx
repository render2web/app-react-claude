import { useEffect, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import toast from 'react-hot-toast'
import type { TipTapDocument } from '../types'
import { getMovieNote } from '../db/notes'
import { saveMovieNote } from '../db/database'

interface MovieNoteEditorProps {
  /** Identificador IMDb de la película cuya nota se edita */
  imdbID: string
}

/**
 * Editor de texto enriquecido (TipTap + StarterKit) para añadir apuntes a una película.
 * Al montarse, hace un SELECT en la DB para cargar la nota existente.
 * Al pulsar "Guardar Apunte", serializa el documento TipTap como JSON y hace un upsert.
 *
 * IMPORTANTE: usa key={imdbID} en el padre para forzar el re-montaje al cambiar de película.
 */
const MovieNoteEditor = ({ imdbID }: MovieNoteEditorProps) => {
  const [isSaving, setIsSaving] = useState(false)
  const [isNoteLoaded, setIsNoteLoaded] = useState(false)

  const editor = useEditor({
    extensions: [StarterKit],
    content: '',
    editorProps: {
      attributes: {
        class: 'min-h-[140px] p-4 text-sm text-gray-200 leading-relaxed focus:outline-none',
      },
    },
  })

  /**
   * Carga la nota existente de la DB cuando el editor está listo.
   * Se dispara una sola vez porque el componente se re-monta vía key={imdbID}.
   */
  useEffect(() => {
    if (!editor) return

    const loadNote = async () => {
      const note = await getMovieNote(imdbID)
      if (note) {
        editor.commands.setContent(note.content)
      }
      setIsNoteLoaded(true)
    }

    loadNote()
  }, [editor, imdbID])

  /** Serializa el contenido TipTap y lo persiste en SQLite vía saveMovieNote. */
  const handleSave = async () => {
    if (!editor || isSaving) return

    setIsSaving(true)
    try {
      await saveMovieNote(imdbID, editor.getJSON() as TipTapDocument)
      toast.success('Apunte guardado correctamente')
    } catch {
      toast.error('No se pudo guardar el apunte')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-gray-300">Mi apunte</h3>

      {/* Área del editor */}
      <div className="rounded-lg border border-gray-700 bg-gray-900 overflow-hidden">
        <EditorContent editor={editor} />
      </div>

      {/* Botón guardar */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={isSaving || !isNoteLoaded}
          className="rounded-lg px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
        >
          {isSaving ? 'Guardando…' : 'Guardar Apunte'}
        </button>
      </div>
    </div>
  )
}

export default MovieNoteEditor
