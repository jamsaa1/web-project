import { useState } from "react";
import "./CreateGroupModal.css";

function CreateGroupModal({ onClose, onCreated, group = null }) {
  const isEditing = group !== null;

  const [name, setName] = useState(group?.group_name || "");
  const [description, setDescription] = useState(
    group?.group_description || ""
  );
  const [visibility, setVisibility] = useState(
    group?.group_visibility || "private"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Luodaan uusi ryhmä
  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        isEditing ? `/api/groups/${group.group_id}` : "/api/groups",
        {
          method: isEditing ? "PUT" : "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            description: description.trim(),
            visibility,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Ryhmän luominen epäonnistui");
      }

      onCreated(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="create-group-overlay">
      <section
        className="create-group-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-group-title"
      >
        <h2 id="create-group-title">
          {isEditing ? "Muokkaa ryhmää" : "Luo uusi ryhmä"}
        </h2>

        <form onSubmit={handleSubmit}>
          <label htmlFor="group-name">Ryhmän nimi *</label>

          <input
            id="group-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            placeholder="Esim. Movie Lovers"
            required
            autoFocus
          />

          <label htmlFor="group-description">Ryhmän kuvaus</label>

          <textarea
            id="group-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={2000}
            placeholder="Kerro ryhmästäsi..."
            rows={5}
          />

          <fieldset>
            <legend>Ryhmän näkyvyys</legend>

            <label className="group-radio">
              <input
                type="radio"
                name="visibility"
                value="public"
                checked={visibility === "public"}
                onChange={(e) => setVisibility(e.target.value)}
              />
              <span>
                Julkinen
                <small>Kaikki voivat löytää ryhmän ja liittyä siihen.</small>
              </span>
            </label>

            <label className="group-radio">
              <input
                type="radio"
                name="visibility"
                value="private"
                checked={visibility === "private"}
                onChange={(e) => setVisibility(e.target.value)}
              />
              <span>
                Yksityinen
                <small>Ryhmään voi liittyä vain kutsulla.</small>
              </span>
            </label>
          </fieldset>

          {error && (
            <p className="create-group-error" role="alert">
              {error}
            </p>
          )}

          <div className="create-group-actions">
            <button type="button" onClick={onClose} disabled={loading}>
              Peruuta
            </button>

            <button type="submit" disabled={loading || !name.trim()}>
              {loading
                ? isEditing
                  ? "Tallennetaan..."
                  : "Luodaan..."
                : isEditing
                ? "Tallenna"
                : "Luo ryhmä"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default CreateGroupModal;
