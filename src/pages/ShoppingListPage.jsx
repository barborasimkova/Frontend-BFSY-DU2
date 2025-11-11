import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { currentUserRole, initialShoppingList } from "../data/shoppingList.mock";

// ID generator
const makeId = () =>
  (window.crypto?.randomUUID && window.crypto.randomUUID()) ||
  `id_${Date.now()}_${Math.random().toString(16).slice(2)}`;

const TR = {
    cs: {
      back: "Zpět",
      completed: "dokončeno",
      viewAs: "Zobrazit jako:",
      owner: "Vlastník",
      member: "Člen",
      menuDelete: "Smazat seznam",
      menuAddMember: "Přidat člena",
      menuRemoveMember: "Odebrat člena",
      menuShowMembers: "Zobrazit členy",
      menuRename: "Přejmenovat",
      menuLeave: "Opustit seznam",
      menuArchive: "Archivovat",
      menuUnarchive: "Odarchivovat",
      menuShowCompleted: "Zobrazit dokončené",
      menuHideCompleted: "Skrýt dokončené",
      enterNewItem: "Zadej název položky:",
      itemEmpty: "Zadej platný název položky.",
      itemTooLong: "Název je příliš dlouhý (max 40 znaků).",
      itemDup: "Tato položka už v seznamu existuje.",
      nameTooLong: "Název je příliš dlouhý (max 60 znaků).",
      membersTitle: "Členové",
      remove: "Odebrat",
      addMemberBtn: "+ Přidat člena",
      doneBtn: "Hotovo",
      listArchived: "Seznam je archivovaný",
      addItem: "Přidat položku",
      profile: "Profil",
      login: "Přihlásit se",
      logout: "Odhlásit se",
      you: "Ty",
    },
    en: {
      back: "Back",
      completed: "completed",
      viewAs: "View as:",
      owner: "Owner",
      member: "Member",
      menuDelete: "Delete List",
      menuAddMember: "Add member",
      menuRemoveMember: "Remove member",
      menuShowMembers: "Show Members",
      menuRename: "Rename",
      menuLeave: "Leave",
      menuArchive: "Archive",
      menuUnarchive: "Unarchive",
      menuShowCompleted: "Show Completed",
      menuHideCompleted: "Hide Completed",
      enterNewItem: "Enter new item:",
      itemEmpty: "Please enter a valid item name.",
      itemTooLong: "Item name is too long (max 40 characters).",
      itemDup: "This item already exists in the list.",
      nameTooLong: "Name is too long (max 60 characters).",
      membersTitle: "Members",
      remove: "Remove",
      addMemberBtn: "+ Add member",
      doneBtn: "Done",
      listArchived: "List is archived",
      addItem: "Add item",
      profile: "Profile",
      login: "Log in",
      logout: "Log out",
      you: "You",
    },
};
  

export default function ShoppingListPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [list, setList] = useState(initialShoppingList);
  const [showCompleted, setShowCompleted] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);

  const [role, setRole] = useState(currentUserRole);
  const canEdit = role === "owner";
  const [isRenaming, setIsRenaming] = useState(false);
  const [lang, setLang] = useState("cs");
  const t = (k) => TR[lang]?.[k] ?? k;
  const [user, setUser] = useState({ id: "u1", name: "Barbora Šimková", avatar: "🙂", loggedIn: true });
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);


  const menuRef = useRef(null);

  function handleLogin() {
    setUser({ id: "u1", name: "Barbora Šimková", avatar: "🙂", loggedIn: true });
    setProfileOpen(false);
  }
  
  function handleLogout() {
    setUser({ id: null, name: "", avatar: "🙂", loggedIn: false });
    setProfileOpen(false);
  }
  

  // close with click outside
  useEffect(() => {
    if (!menuOpen && !profileOpen) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen, profileOpen]);
  



  // ESC – zavřít menu, modal i rename input
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setMembersOpen(false);
        setIsRenaming(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  // current user
  const currentUserId = "u1";
  const isMember =
    role === "member" || list.members.some((m) => m.userId === currentUserId);

  if (id !== list.id) {
    return (
      <div style={{ padding: 16 }}>
        <p>Seznam {id} nenalezen.</p>
        <button onClick={() => navigate("/")}>{t("back")}</button>
      </div>
    );
  }

  // === Rename list ===
  const startRename = () => {
    if (!canEdit) return;
    setIsRenaming(true);
  };

  const commitRename = (value) => {
    if (!canEdit) return;
    const n = (value ?? "").toString().trim();
    if (!n) {
      setIsRenaming(false);
      return;
    }
    if (n.length > 60) {
      alert(t("nameTooLong"));
      return;
    }
    setList((l) => ({ ...l, name: n }));
    setIsRenaming(false);
  };

  // === Items ===
  const addItem = (name) => {
    const nRaw = (name ?? "").toString();
    const n = nRaw.trim();
    if (!n) {
      alert(t("itemEmpty"));
      return;
    }
    if (n.length > 40) {
      alert(t("itemTooLong"));
      return;
    }

    const norm = n.normalize("NFKC").toLocaleLowerCase();

    setList((l) => {
      const exists = l.items.some((it) => {
        const itName = (it.name ?? "").toString().trim();
        const itNorm = itName.normalize("NFKC").toLocaleLowerCase();
        return itNorm === norm;
      });
      if (exists) {
        alert(t("itemDup"));
        return l;
      }
      return {
        ...l,
        items: [...l.items, { id: makeId(), name: n, done: false }],
      };
    });
  };

  const toggleItem = (itemId) => {
    setList((l) => ({
      ...l,
      items: l.items.map((it) =>
        it.id === itemId ? { ...it, done: !it.done } : it
      ),
    }));
  };

  const deleteItem = (itemId) => {
    setList((l) => ({ ...l, items: l.items.filter((it) => it.id !== itemId) }));
  };

  // === Members / archive ===
  const toggleArchive = () => {
    if (!canEdit) return;
    setList((l) => ({ ...l, archived: !l.archived }));
  };

  const addMember = () => {
    if (!canEdit) return;
    const name = window.prompt("Name of member to add:");
    if (!name) return;
    const n = name.trim();
    if (!n) return;

    // duplications - case-sensitive
    const exists = list.members.some(
      (m) => m.name.trim().toLocaleLowerCase() === n.toLocaleLowerCase()
    );
    if (exists) {
      alert("Member with this name already exists.");
      return;
    }

    const id = makeId();
    setList((l) => ({
      ...l,
      members: [...l.members, { userId: id, name: n, role: "member" }],
    }));
  };

  const removeMember = () => {
    if (!canEdit) return;
    const name = window.prompt("Type exact member name to remove:");
    if (!name) return;
    const n = name.trim();
    if (!n) return;
    setList((l) => ({
      ...l,
      members: l.members.filter(
        (m) => m.role === "owner" || m.name.trim() !== n
      ),
    }));
  };

  const leaveList = () => {
    if (!isMember) return;
    const me = list.members.find((m) => m.userId === currentUserId);
    if (!me || me.role === "owner") {
      alert("Owner cannot leave in this demo.");
      return;
    }
    setList((l) => ({
      ...l,
      members: l.members.filter((m) => m.userId !== currentUserId),
    }));
    navigate("/");
  };

  // derived
  const completedCount = list.items.filter((i) => i.done).length;
  const visibleItems = list.items.filter((it) => (showCompleted ? true : !it.done));

  return (
    <>
      {/* Top bar */}
      <div className="tickyTopbar">
        <div className="tickyBrand">Ticky</div>
        <div className="tickyRight">
  <div
    className="tickyFlag"
    onClick={() => setLang(lang === "cs" ? "en" : "cs")}
    role="button"
    title={lang === "cs" ? "Switch to English" : "Přepnout do češtiny"}
    aria-label="Language toggle"
    style={{ cursor: "pointer" }}
  >
    {lang === "cs" ? "🇨🇿" : "🇬🇧"}
  </div>

  {/* Profile */}
  <div className="profileWrap" ref={profileRef}>
    <button
      className="tickyAvatar profileBtn"
      onClick={() => setProfileOpen(v => !v)}
      aria-haspopup="menu"
      aria-expanded={profileOpen}
      title={t("profile")}
    >
      {user.avatar || "🙂"}
    </button>

    {profileOpen && (
      <div className="profilePanel" role="menu">
        <div className="profileRow">
          <div className="profileAvatarBig">{user.avatar || "🙂"}</div>
          <div>
            <div className="profileName">{user.loggedIn ? (user.name || t("you")) : t("profile")}</div>
            <div className="profileSub">{user.loggedIn ? t("you") : ""}</div>
          </div>
        </div>

        <div className="profileActions">
          {user.loggedIn ? (
            <button role="menuitem" onClick={handleLogout}>
              {t("logout")}
            </button>
          ) : (
            <button role="menuitem" onClick={handleLogin}>
              {t("login")}
            </button>
          )}
        </div>
      </div>
    )}
  </div>
</div>

      </div>

      {/* Page */}
      <div className="page">
        {/* ← Back */}
        <button className="backBtn" onClick={() => navigate("/")} aria-label="Back to lists">{`← ${t("back")}`}
        </button>


        {/* Title / rename */}
        {canEdit && isRenaming ? (
          <input
            className="titleInput"
            defaultValue={list.name}
            autoFocus
            maxLength={60}
            aria-label="List name"
            onBlur={(e) => commitRename(e.target.value)}
            onKeyDown={(e) =>
              e.key === "Enter" && commitRename(e.currentTarget.value)
            }
          />
        ) : (
          <h1
            className="headerTitle"
            onDoubleClick={startRename}
            title={canEdit ? "Double-click to rename" : undefined}
          >
            {list.name}
          </h1>
        )}

        <div className="headerSubtitle">{completedCount} {t("completed")}</div>

        {/* Controls row: role switch + menu */}
        <div className="controlsRow">
          <div className="roleSwitch" role="group" aria-label="View as">
          <span style={{ fontSize: 12, color: "#666" }}>{t("viewAs")}</span>
        <button onClick={() => setRole("owner")} disabled={role === "owner"}>{t("owner")}
        </button>
        <button onClick={() => setRole("member")} disabled={role === "member"}>{t("member")}
        </button>

          </div>

          <div className="menuWrap" ref={menuRef}>
            <button
              className="menuBtn"
              onClick={() => setMenuOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Open menu"
            >
              ⋯
            </button>
            {menuOpen && (
              <div className="menuPanel" role="menu">
                {canEdit && (
                    <button role="menuitem" onClick={() => { alert(t("menuDelete")); setMenuOpen(false); }}>{t("menuDelete")}
                    </button>
                )}

                {canEdit && (
                    <button role="menuitem" onClick={() => { addMember(); setMenuOpen(false); }}>{t("menuAddMember")}
                    </button>
                )}
                {canEdit && (
                    <button role="menuitem" onClick={() => { removeMember(); setMenuOpen(false); }}>{t("menuRemoveMember")}
                    </button>
                )}
                    <button role="menuitem" onClick={() => { setMembersOpen(true); setMenuOpen(false); }}>{t("menuShowMembers")}
                    </button>
                {canEdit && (
                    <button role="menuitem" onClick={() => { startRename(); setMenuOpen(false); }}>{t("menuRename")}
                    </button>
                )}
                {role === "member" && (
                    <button role="menuitem" onClick={() => { leaveList(); setMenuOpen(false); }}>{t("menuLeave")}
                    </button>
                )}
                {canEdit && (
                    <button role="menuitem" onClick={() => { toggleArchive(); setMenuOpen(false); }}>{list.archived ? t("menuUnarchive") : t("menuArchive")}
                    </button>
                )}
                <button role="menuitem" onClick={() => { setShowCompleted((v) => !v); setMenuOpen(false); }}>
                    {showCompleted ? t("menuHideCompleted") : t("menuShowCompleted")}
                    </button>

              </div>
            )}
          </div>
        </div>

        {/* Items */}
        <ul className="itemList">
          {visibleItems.map((it) => (
            <li key={it.id} className={`itemRow ${it.done ? "done" : ""}`}>
              <input
                className="check"
                type="checkbox"
                checked={it.done}
                onChange={() => !list.archived && toggleItem(it.id)}
                disabled={list.archived}
                aria-label={it.done ? "Mark as not completed" : "Mark as completed"}
              />
              <span className="name">{it.name}</span>
              <button
                className="deleteBtn"
                onClick={() => !list.archived && deleteItem(it.id)}
                disabled={list.archived}
                aria-label="Delete item"
                title="Delete"
              />
            </li>
          ))}
        </ul>

        {/* FAB */}
        {!(menuOpen || membersOpen) && (
          <button
            className="fab"
            onClick={() => {
              const val = window.prompt(t("Enter new item:"));
              if (val) addItem(val);
            }}
            disabled={list.archived}
            aria-disabled={list.archived}
            title={list.archived ? "List is archived" : "Add item"}
          >
            ＋
          </button>
        )}

        {/* Members modal */}
        {membersOpen && (
          <div
            className="modalOverlay"
            onClick={() => setMembersOpen(false)}
            aria-modal="true"
            role="dialog"
          >
            <div
              className="modalCard"
              onClick={(e) => e.stopPropagation()}
              role="document"
            >
              <div className="modalHeader">
                <h3 style={{ margin: 0 }}>
                  {t("membersTitle")} ({list.members.length})
                </h3>
                <button onClick={() => setMembersOpen(false)} aria-label="Close">
                  ✕
                </button>
              </div>

              <ul style={{ listStyle: "none", padding: 0, marginTop: 12 }}>
                {list.members.map((m) => (
                  <li
                    key={m.userId}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "8px 0",
                      borderBottom: "1px solid #eee",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{m.name}</div>
                      <div style={{ fontSize: 12, color: "#666" }}>{m.role}</div>
                    </div>

                    {canEdit && m.role !== "owner" && (
                      <button
                        onClick={() => {
                          setList((l) => ({
                            ...l,
                            members: l.members.filter(
                              (x) => x.userId !== m.userId
                            ),
                          }));
                        }}
                      >
                        Remove
                      </button>
                    )}
                  </li>
                ))}
              </ul>

              {canEdit && (
                <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                  <button
                    onClick={() => {
                      const name = window.prompt("Name of member to add:");
                      if (!name) return;
                      const n = name.trim();
                      if (!n) return;
                      const exists = list.members.some(
                        (m) =>
                          m.name.trim().toLocaleLowerCase() ===
                          n.toLocaleLowerCase()
                      );
                      if (exists) {
                        alert("Member with this name already exists.");
                        return;
                      }
                      const id = makeId();
                      setList((l) => ({
                        ...l,
                        members: [
                          ...l.members,
                          { userId: id, name: n, role: "member" },
                        ],
                      }));
                    }}
                  >
                    {t("addMemberBtn")}
                  </button>
                  <button onClick={() => setMembersOpen(false)}>{t("doneBtn")}</button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}





