import searchIcon from "../assets/icons/search.svg";
import "./GroupFilters.css";

function GroupFilters({ search, setSearch }) {
  return (
    <aside className="group-filters">
      <h2>Suodattimet</h2>

      <div className="group-filters-panel">
        <label htmlFor="group-search">Hae ryhmiä</label>

        <div className="group-search">
          <img src={searchIcon} alt="" />

          <input
            id="group-search"
            type="search"
            placeholder="Hae ryhmiä..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          type="button"
          className="group-clear-filters"
          onClick={() => setSearch("")}
        >
          Tyhjennä suodattimet
        </button>
      </div>
    </aside>
  );
}

export default GroupFilters;
