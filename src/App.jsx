import { useState, useEffect } from "react";
import { supabase } from "./lib/supabase";
import Auth from "./components/Auth";
import {
  Upload,
  ArrowLeft,
  Trash2,
  LayoutDashboard,
  FolderKanban,
  Camera,
  Settings,
  Search,
  Plus,
  Cloud,
  HardHat,
  Image,
  ArrowUpRight,
  Pencil,
  Download,
  LogOut,
  UserRound,
  Mail,
} from "lucide-react";

function App() {

  const [session, setSession] = useState(null);
const [checkingSession, setCheckingSession] = useState(true);

const [projects, setProjects] = useState([]);
const [showProjectForm, setShowProjectForm] = useState(false);
const [projectName, setProjectName] = useState("");
const [projectLocation, setProjectLocation] = useState("");
const [projectDescription, setProjectDescription] = useState("");
const [savingProject, setSavingProject] = useState(false);
const [projectMessage, setProjectMessage] = useState("");
const [selectedProject, setSelectedProject] = useState(null);
const [photos, setPhotos] = useState([]);
const [selectedFiles, setSelectedFiles] = useState([]);
const [photoCategory, setPhotoCategory] = useState("During");
const [photoDescription, setPhotoDescription] = useState("");
const [uploadingPhotos, setUploadingPhotos] = useState(false);
const [photoMessage, setPhotoMessage] = useState("");
const [filterCategory, setFilterCategory] = useState("All");
const [previewPhoto, setPreviewPhoto] = useState(null);
const [totalPhotos, setTotalPhotos] = useState(0);
const [projectPhotoCounts, setProjectPhotoCounts] = useState({});
const [storageUsed, setStorageUsed] = useState(0);
const [searchQuery, setSearchQuery] = useState("");
const [searchablePhotos, setSearchablePhotos] = useState([]);
const [editingProject, setEditingProject] = useState(null);
const [editProjectName, setEditProjectName] = useState("");
const [editProjectLocation, setEditProjectLocation] = useState("");
const [editProjectDescription, setEditProjectDescription] = useState("");
const [updatingProject, setUpdatingProject] = useState(false);
const [editProjectMessage, setEditProjectMessage] = useState("");
const [showProfileMenu, setShowProfileMenu] = useState(false);
const [showProfileSettings, setShowProfileSettings] = useState(false);
const [adminName, setAdminName] = useState("");
const [companyName, setCompanyName] = useState("");
const [savingProfile, setSavingProfile] = useState(false);
const [logoFile, setLogoFile] = useState(null);
const [companyLogoUrl, setCompanyLogoUrl] = useState("");
const [profileMessage, setProfileMessage] = useState("");
const [showAllPhotos, setShowAllPhotos] = useState(false);
const [showMyProjects, setShowMyProjects] = useState(false);
const [allPhotos, setAllPhotos] = useState([]);
const [loadingAllPhotos, setLoadingAllPhotos] = useState(false);
const [allPhotosCategory, setAllPhotosCategory] = useState("All");
const [showEmailModal, setShowEmailModal] = useState(false);
const [emailRecipient, setEmailRecipient] = useState("");
const [emailSubject, setEmailSubject] = useState("");
const [emailMessage, setEmailMessage] = useState("");
const [emailMode, setEmailMode] = useState("all");
const [selectedEmailPhotoIds, setSelectedEmailPhotoIds] = useState([]);
const [sendingEmail, setSendingEmail] = useState(false);
const [emailStatus, setEmailStatus] = useState("");



useEffect(() => {
  supabase.auth.getSession().then(({ data }) => {
    setSession(data.session);
    setCheckingSession(false);
  });

 

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    setSession(session);
    setCheckingSession(false);
  });

  return () => subscription.unsubscribe();
}, []);

 useEffect(() => {
  if (session) {
    (async () => {
    setAdminName(session.user.user_metadata?.full_name || "");
    setCompanyName(session.user.user_metadata?.company_name || "");
    const logoPath = session.user.user_metadata?.company_logo_path;

if (logoPath) {
  const { data, error } = await supabase.storage
    .from("site-photos")
    .createSignedUrl(logoPath, 3600);

  if (!error) {
    setCompanyLogoUrl(data.signedUrl);
  }
} else {
  setCompanyLogoUrl("");
}
    loadProjects();
    loadTotalPhotos();
    loadProjectPhotoCounts();
    loadStorageUsed();
    loadSearchablePhotos();
    })();
  } else {
    setProjects([]);
    setTotalPhotos(0);
    setProjectPhotoCounts({});
    setStorageUsed(0);
    setSearchablePhotos([]);
  }
}, [session]);

if (checkingSession) {
  return <div className="p-10 text-center">Loading SiteVault...</div>;
}

if (!session) {
  return <Auth />;
}


async function loadProjects() {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Projects loading error:", error.message);
    return;
  }

  setProjects(data || []);
}


async function createProject(e) {
  e.preventDefault();

  if (!projectName.trim()) return;

  setSavingProject(true);
  setProjectMessage("");

  const { error } = await supabase
    .from("projects")
    .insert({
      user_id: session.user.id,
      name: projectName.trim(),
      location: projectLocation.trim(),
      description: projectDescription.trim(),
    });

  if (error) {
    setProjectMessage(error.message);
  } else {
    setProjectName("");
    setProjectLocation("");
    setProjectDescription("");
    setShowProjectForm(false);
    await loadProjects();
  }

  setSavingProject(false);
}
async function updateProject(e) {
  e.preventDefault();

  if (!editingProject || !editProjectName.trim()) {
    setEditProjectMessage("Project name is required");
    return;
  }

  setUpdatingProject(true);
  setEditProjectMessage("");

  const { error } = await supabase
    .from("projects")
    .update({
      name: editProjectName.trim(),
      location: editProjectLocation.trim(),
      description: editProjectDescription.trim(),
    })
    .eq("id", editingProject.id)
    .eq("user_id", session.user.id);

  if (error) {
    setEditProjectMessage(error.message);
  } else {
    setEditingProject(null);
    setEditProjectName("");
    setEditProjectLocation("");
    setEditProjectDescription("");
    setEditProjectMessage("");

    await loadProjects();
  }

  setUpdatingProject(false);
}

async function saveProfile(e) {
  e.preventDefault();

  if (!adminName.trim() || !companyName.trim()) {
    setProfileMessage("Please enter both name and company name.");
    return;
  }

  setSavingProfile(true);
  setProfileMessage("");

  const { error } = await supabase.auth.updateUser({
    data: {
      full_name: adminName.trim(),
      company_name: companyName.trim(),
    },
  });

  if (error) {
    setProfileMessage(error.message);
  } else {
    setProfileMessage("Profile updated successfully!");
    setShowProfileSettings(false);
  }

  setSavingProfile(false);
}

async function uploadCompanyLogo() {
  if (!logoFile) {
    alert("Please select a logo first.");
    return;
  }

  if (!logoFile.type.startsWith("image/")) {
    alert("Please select a valid image.");
    return;
  }

  try {
    const filePath = `${session.user.id}/company-logo/${Date.now()}-${logoFile.name}`;

    const { error: uploadError } = await supabase.storage
      .from("site-photos")
      .upload(filePath, logoFile, {
        contentType: logoFile.type,
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { error: updateError } = await supabase.auth.updateUser({
      data: {
        company_logo_path: filePath,
      },
    });

    if (updateError) throw updateError;

    const { data, error: urlError } = await supabase.storage
      .from("site-photos")
      .createSignedUrl(filePath, 3600);

    if (urlError) throw urlError;

    setCompanyLogoUrl(data.signedUrl);
    setLogoFile(null);

    alert("Company logo uploaded successfully!");
  } catch (error) {
    alert("Logo upload failed: " + error.message);
  }
}

async function removeCompanyLogo() {
  const confirmed = window.confirm(
    "Are you sure you want to remove the company logo?"
  );

  if (!confirmed) return;

  try {
    const oldPath = session.user.user_metadata?.company_logo_path;

    const { error } = await supabase.auth.updateUser({
      data: {
        company_logo_path: null,
      },
    });

    if (error) throw error;

    if (oldPath) {
      const { error: storageError } = await supabase.storage
        .from("site-photos")
        .remove([oldPath]);

      if (storageError) {
        console.error("Old logo cleanup failed:", storageError.message);
      }
    }

    setCompanyLogoUrl("");
    setLogoFile(null);
    setProfileMessage("Company logo removed successfully!");
  } catch (error) {
    alert("Logo removal failed: " + error.message);
  }
}

async function deleteProject(project) {
  const confirmDelete = window.confirm(
    `Are you sure you want to delete "${project.name}" and all its photos?`
  );

  if (!confirmDelete) return;

  try {
    // Get all photos belonging to this project
    const { data: projectPhotos, error: fetchError } = await supabase
      .from("photos")
      .select("id, storage_path")
      .eq("project_id", project.id)
      .eq("user_id", session.user.id);

    if (fetchError) throw fetchError;

    // Delete files from private Storage bucket
    const storagePaths = (projectPhotos || [])
      .map((photo) => photo.storage_path)
      .filter(Boolean);

    if (storagePaths.length > 0) {
      const { error: storageError } = await supabase.storage
        .from("site-photos")
        .remove(storagePaths);

      if (storageError) throw storageError;
    }

    // Delete project record (photos rows are removed by database cascade)
    const { error: deleteError } = await supabase
      .from("projects")
      .delete()
      .eq("id", project.id)
      .eq("user_id", session.user.id);

    if (deleteError) throw deleteError;

    await loadProjects();
    await loadTotalPhotos();
    await loadProjectPhotoCounts();
    await loadStorageUsed();
    await loadSearchablePhotos();

    if (selectedProject?.id === project.id) {
      setSelectedProject(null);
      setPhotos([]);
    }

    alert("Project deleted successfully!");
  } catch (error) {
    alert("Delete failed: " + error.message);
  }
}
async function loadPhotosForProject(projectId) {
  const { data, error } = await supabase
    .from("photos")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Photos loading error:", error.message);
    setPhotoMessage(error.message);
    return;
  }

  const photosWithUrls = await Promise.all(
    (data || []).map(async (photo) => {
      const { data: signedData, error: signedError } =
        await supabase.storage
          .from("site-photos")
          .createSignedUrl(photo.storage_path, 3600);

      return {
        ...photo,
        signedUrl: signedError ? null : signedData.signedUrl,
      };
    })
  );

  setPhotos(photosWithUrls);
}

async function loadAllPhotos() {
  setLoadingAllPhotos(true);

  try {
    const { data, error } = await supabase
      .from("photos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const photosWithDetails = await Promise.all(
      (data || []).map(async (photo) => {
        const { data: signedData, error: signedError } =
          await supabase.storage
            .from("site-photos")
            .createSignedUrl(photo.storage_path, 3600);

        const project = projects.find(
          (item) => item.id === photo.project_id
        );

        return {
          ...photo,
          signedUrl: signedError ? null : signedData.signedUrl,
          projectName: project?.name || "Unknown Project",
        };
      })
    );

    setAllPhotos(photosWithDetails);
  } catch (error) {
    console.error("All photos loading error:", error.message);
    alert("Could not load photos: " + error.message);
  } finally {
    setLoadingAllPhotos(false);
  }
}

async function loadTotalPhotos() {


  const { count, error } = await supabase
    .from("photos")
    .select("*", { count: "exact", head: true });

  if (error) {
    console.error("Total photos error:", error.message);
    return;
  }

  setTotalPhotos(count || 0);
}
async function loadStorageUsed() {
  const { data, error } = await supabase
    .from("photos")
    .select("file_size");

  if (error) {
    console.error("Storage calculation error:", error.message);
    return;
  }

  const totalBytes = (data || []).reduce(
    (total, photo) => total + Number(photo.file_size || 0),
    0
  );

  setStorageUsed(totalBytes);
}
async function loadProjectPhotoCounts() {
  const { data, error } = await supabase
    .from("photos")
    .select("project_id");

  if (error) {
    console.error("Project photo counts error:", error.message);
    return;
  }

  const counts = {};

  (data || []).forEach((photo) => {
    counts[photo.project_id] = (counts[photo.project_id] || 0) + 1;
  });

  setProjectPhotoCounts(counts);
}
async function loadSearchablePhotos() {
  const { data, error } = await supabase
    .from("photos")
    .select("id, project_id, file_name");

  if (error) {
    console.error("Search photos error:", error.message);
    return;
  }

  setSearchablePhotos(data || []);
}
async function uploadPhotos() {
  if (selectedFiles.length === 0 || !selectedProject) {
    setPhotoMessage("Please select photos first.");
    return;
  }

  setUploadingPhotos(true);
  setPhotoMessage("");

  let uploadedCount = 0;

  for (const file of selectedFiles) {
    if (!file.type.startsWith("image/")) {
      setPhotoMessage(`${file.name} is not a valid image.`);
      continue;
    }

    const storagePath = `${session.user.id}/${selectedProject.id}/${Date.now()}-${file.name}`;

    const { error: storageError } = await supabase.storage
      .from("site-photos")
      .upload(storagePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (storageError) {
      setPhotoMessage(storageError.message);
      continue;
    }

    const { error: dbError } = await supabase.from("photos").insert({
      user_id: session.user.id,
      project_id: selectedProject.id,
      file_name: file.name,
      storage_path: storagePath,
      category: photoCategory,
      description: photoDescription,
      file_size: file.size,
    });

    if (dbError) {
      await supabase.storage.from("site-photos").remove([storagePath]);
      setPhotoMessage(dbError.message);
      continue;
    }

    uploadedCount++;
  }

  if (uploadedCount > 0) {
    setPhotoMessage(`${uploadedCount} photo(s) uploaded successfully!`);
    setSelectedFiles([]);
    setPhotoDescription("");
    await loadPhotosForProject(selectedProject.id);
    await loadTotalPhotos();
    await loadProjectPhotoCounts();
    await loadStorageUsed();
    await loadSearchablePhotos();
  }

  setUploadingPhotos(false);
}
async function deletePhoto(photo) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this photo?"
  );

  if (!confirmed) return;

  setPhotoMessage("");

  const { error: storageError } = await supabase.storage
    .from("site-photos")
    .remove([photo.storage_path]);

  if (storageError) {
    setPhotoMessage(storageError.message);
    return;
  }

  const { error: dbError } = await supabase
    .from("photos")
    .delete()
    .eq("id", photo.id);

  if (dbError) {
    setPhotoMessage(dbError.message);
    return;
  }

  setPhotoMessage("Photo deleted successfully!");
  await loadPhotosForProject(selectedProject.id);
  await loadTotalPhotos();
  await loadProjectPhotoCounts();
  await loadStorageUsed();
  await loadSearchablePhotos();
}


async function deleteAllPhoto(photo) {
  const confirmed = window.confirm(
    "Are you sure you want to permanently delete this photo?"
  );

  if (!confirmed) return;

  try {
    // Delete photo from Storage
    const { error: storageError } = await supabase.storage
      .from("site-photos")
      .remove([photo.storage_path]);

    if (storageError) throw storageError;

    // Delete photo record from Database
    const { error: dbError } = await supabase
      .from("photos")
      .delete()
      .eq("id", photo.id)
      .eq("user_id", session.user.id);

    if (dbError) throw dbError;

    // Update All Photos screen
    setAllPhotos((currentPhotos) =>
      currentPhotos.filter((item) => item.id !== photo.id)
    );

    // Close preview if the deleted photo is open
    if (previewPhoto?.id === photo.id) {
      setPreviewPhoto(null);
    }

    // Refresh dashboard statistics
    await loadTotalPhotos();
    await loadProjectPhotoCounts();
    await loadStorageUsed();
    await loadSearchablePhotos();

    alert("Photo deleted successfully!");
  } catch (error) {
    alert("Photo deletion failed: " + error.message);
  }
}


async function downloadAllPhoto(photo) {
  try {
    const { data, error } = await supabase.storage
      .from("site-photos")
      .download(photo.storage_path);

    if (error) throw error;

    const url = URL.createObjectURL(data);
    const link = document.createElement("a");

    link.href = url;
    link.download = photo.file_name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  } catch (error) {
    alert("Photo download failed: " + error.message);
  }
}


async function sendProjectPhotosEmail() {
  if (!emailRecipient.trim()) {
    setEmailStatus("Please enter recipient email.");
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(emailRecipient.trim())) {
    setEmailStatus("Please enter a valid email address.");
    return;
  }

  const photoIds =
    emailMode === "all"
      ? photos.map((photo) => photo.id)
      : selectedEmailPhotoIds;

  if (photoIds.length === 0) {
    setEmailStatus("Please select at least one photo.");
    return;
  }

  if (photoIds.length > 20) {
    setEmailStatus("Maximum 20 photos can be sent at once.");
    return;
  }

  setSendingEmail(true);
  setEmailStatus("");

  try {
    const { data, error } = await supabase.functions.invoke(
      "send-project-photos",
      {
        body: {
          projectId: selectedProject.id,
          photoIds,
          recipient: emailRecipient.trim(),
          subject: emailSubject,
          message: emailMessage,
        },
      }
    );

    if (error) throw error;
    if (data?.error) throw new Error(data.error);

    setEmailStatus("Email sent successfully!");
  } catch (error) {
    console.error("Email sending error:", error);
    setEmailStatus(error.message || "Failed to send email.");
  } finally {
    setSendingEmail(false);
  }
}


const filteredProjects = projects.filter((project) => {
  const query = searchQuery.trim().toLowerCase();

  if (!query) return true;

  const projectMatches =
    project.name?.toLowerCase().includes(query) ||
    project.location?.toLowerCase().includes(query) ||
    project.description?.toLowerCase().includes(query);

  const photoMatches = searchablePhotos.some(
    (photo) =>
      photo.project_id === project.id &&
      photo.file_name?.toLowerCase().includes(query)
  );

  return projectMatches || photoMatches;
});

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-slate-800">

      {selectedProject && (
  <div className="fixed inset-y-0 left-0 right-0 z-40 overflow-y-auto bg-slate-50 p-6 md:left-64">
    <div className="mx-auto max-w-6xl">
      <button
        onClick={() => {
          setSelectedProject(null);
          setPhotos([]);
          setPhotoMessage("");
        }}
        className="mb-6 flex items-center gap-2 text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft size={20} />
        Back to Dashboard
      </button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">
          {selectedProject.name}
        </h1>
        <p className="mt-2 text-slate-500">
          {selectedProject.location || "Location not added"}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-xl font-semibold">Upload Site Photos</h2>

        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
          className="mb-4 block w-full text-sm"
        />

        <select
          value={photoCategory}
          onChange={(e) => setPhotoCategory(e.target.value)}
          className="mb-4 w-full rounded-lg border border-slate-300 p-3"
        >
          <option value="Before">Before</option>
          <option value="During">During</option>
          <option value="After">After</option>
        </select>

        <textarea
          value={photoDescription}
          onChange={(e) => setPhotoDescription(e.target.value)}
          placeholder="Photo description (optional)"
          className="mb-4 w-full rounded-lg border border-slate-300 p-3"
        />

        <button
          onClick={uploadPhotos}
          disabled={uploadingPhotos || selectedFiles.length === 0}
          className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {uploadingPhotos ? "Uploading..." : "Upload Photos"}
        </button>

        {photoMessage && (
          <p className="mt-3 text-sm text-slate-600">{photoMessage}</p>
        )}
      </div>

      <div className="mt-8">
        <h2 className="mb-5 text-2xl font-bold">Project Gallery</h2>
        <button
  onClick={() => {
    setEmailMode("all");
    setSelectedEmailPhotoIds([]);
    setEmailRecipient("");
    setEmailSubject(`Project Photos - ${selectedProject.name}`);
    setEmailMessage("");
    setEmailStatus("");
    setShowEmailModal(true);
  }}
  className="mb-5 flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
>
  <Mail size={18} />
  Send via Email
</button>
        <div className="mb-5 flex flex-wrap gap-2">
  {["All", "Before", "During", "After"].map((category) => (
    <button
      key={category}
      onClick={() => setFilterCategory(category)}
      className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
        filterCategory === category
          ? "bg-blue-600 text-white"
          : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
      }`}
    >
      {category}
    </button>
  ))}
</div>

        {photos.length === 0 ? (
          <p className="text-slate-500">No photos uploaded yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {photos
  .filter(
    (photo) =>
      filterCategory === "All" || photo.category === filterCategory
  )
  .map((photo) => (
              <div
                key={photo.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                {photo.signedUrl ? (
                  <img
  src={photo.signedUrl}
  alt={photo.file_name}
  onClick={() => setPreviewPhoto(photo)}
  className="h-56 w-full cursor-pointer object-cover transition hover:scale-105"
/>
                ) : (
                  <div className="flex h-56 items-center justify-center bg-slate-100 text-slate-500">
                    Image unavailable
                  </div>
                )}

                <div className="p-4">
                  <p className="font-semibold">{photo.file_name}</p>
                  <p className="mt-1 text-sm text-blue-600">
                    {photo.category}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    {photo.description}
                  </p>
                  
                  
                  <button
  onClick={() => deletePhoto(photo)}
  className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
>
  <Trash2 size={16} />
  Delete Photo
</button>
<button
  onClick={async () => {
    try {
      const response = await fetch(photo.signedUrl);

      if (!response.ok) {
        throw new Error("Photo download failed");
      }

      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = photo.file_name || "site-photo";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      alert(error.message);
    }
  }}
  className="mt-3 ml-2 inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-100"
>
  <Download size={16} />
  Download Photo
</button>
                </div>
              </div>

            ))}
          </div>
          
        )}
      </div>
      {previewPhoto && (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
    onClick={() => setPreviewPhoto(null)}
  >
    <div
      className="relative w-full max-w-5xl"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        onClick={() => setPreviewPhoto(null)}
        className="absolute -right-2 -top-12 rounded-full bg-white p-2 text-slate-800"
      >
        ✕
      </button>

      <img
        src={previewPhoto.signedUrl}
        alt={previewPhoto.file_name}
        className="mx-auto max-h-[75vh] max-w-full rounded-lg object-contain"
      />

      <div className="mt-4 text-center text-white">
        <h3 className="text-xl font-semibold">
          {previewPhoto.file_name}
        </h3>
        <p className="mt-1 text-sm text-slate-300">
          Category: {previewPhoto.category}
        </p>
        <p className="mt-1 text-sm text-slate-300">
          {previewPhoto.description}
        </p>
      </div>
    </div>
  </div>
)}
    </div>
  </div>
  
)}

<button
  onClick={() => {
    setShowAllPhotos(true);
    loadAllPhotos();
  }}
  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 transition ${
    showAllPhotos
      ? "bg-blue-50 font-semibold text-blue-600"
      : "text-slate-600 hover:bg-blue-50 hover:text-blue-600"
  }`}
>
  <Camera size={19} />
  All Photos
</button>


{showAllPhotos && (
  <div className="fixed inset-y-0 left-0 right-0 z-40 overflow-y-auto bg-slate-50 p-6 md:left-64">
    <div className="mx-auto max-w-7xl">

      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            All Photos
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Photos from all your construction projects.
          </p>
        </div>

        <button
          onClick={() => setShowAllPhotos(false)}
          className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
        >
          Back to Dashboard
        </button>
      </div>

      <div className="mb-6 rounded-xl border bg-white p-4">
        <p className="text-sm text-slate-500">Total Photos</p>
        <h2 className="mt-1 text-2xl font-bold">
          {allPhotos.length}
        </h2>
      </div>


<div className="mb-6 flex flex-wrap gap-3">
  {["All", "Before", "During", "After"].map((category) => (
    <button
      key={category}
      onClick={() => setAllPhotosCategory(category)}
      className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
        allPhotosCategory === category
          ? "bg-blue-600 text-white shadow-md"
          : "border bg-white text-slate-600 hover:bg-blue-50 hover:text-blue-600"
      }`}
    >
      {category}
    </button>
  ))}
</div>


      {loadingAllPhotos ? (
        <p className="py-10 text-center text-slate-500">
          Loading photos...
        </p>
      ) : allPhotos.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed bg-white p-12 text-center">
          <Camera size={40} className="mx-auto mb-4 text-slate-400" />
          <h3 className="text-lg font-bold">No Photos Found</h3>
          <p className="mt-2 text-sm text-slate-500">
            Upload photos to your projects to see them here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {allPhotos
  .filter((photo) =>
    allPhotosCategory === "All" ||
    photo.category === allPhotosCategory
  )
  .map((photo) => (
            <div
              key={photo.id}
              className="overflow-hidden rounded-2xl border bg-white shadow-sm"
            >
              {photo.signedUrl ? (
                <img
  src={photo.signedUrl}
  alt={photo.file_name}
  onClick={() => setPreviewPhoto(photo)}
  className="h-56 w-full cursor-pointer object-cover transition hover:scale-105"
/>
              ) : (
                <div className="flex h-56 items-center justify-center bg-slate-100">
                  Image unavailable
                </div>
              )}

              <div className="p-4">
                <h3 className="truncate font-semibold text-slate-800">
                  {photo.file_name}
                </h3>
                <p className="mt-2 text-sm text-blue-600">
                  {photo.projectName}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Category: {photo.category}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  {photo.description}
                </p>



<div className="mt-4 flex flex-wrap gap-2">
  <button
    onClick={() => downloadAllPhoto(photo)}
    className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-100"
  >
    <Download size={16} />
    Download Photo
  </button>

  <button
    onClick={() => deleteAllPhoto(photo)}
    className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
  >
    <Trash2 size={16} />
    Delete Photo
  </button>
</div>


              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  </div>
)}


{showMyProjects && (
  <div className="fixed inset-y-0 left-0 right-0 z-40 overflow-y-auto bg-slate-50 p-6 md:left-64">
    <div className="mx-auto max-w-7xl">

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            My Projects
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage all your construction projects.
          </p>
        </div>

        <button
          onClick={() => {
            setShowMyProjects(false);
            setShowProjectForm(true);
          }}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          New Project
        </button>
      </div>

      <div className="mb-6 rounded-xl border bg-white p-5">
        <p className="text-sm text-slate-500">Total Projects</p>
        <h2 className="mt-1 text-2xl font-bold text-slate-900">
          {projects.length}
        </h2>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed bg-white p-12 text-center">
          <FolderKanban size={40} className="mx-auto mb-4 text-slate-400" />
          <h3 className="text-lg font-bold">No Projects Yet</h3>
          <p className="mt-2 text-sm text-slate-500">
            Create your first construction project.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <div
              key={project.id}
              onClick={() => {
                setSelectedProject(project);
                setShowMyProjects(false);
                setPhotoMessage("");
                loadPhotosForProject(project.id);
              }}
              className="cursor-pointer rounded-2xl border bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <FolderKanban size={24} />
                </div>
                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                  Active
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-800">
                {project.name}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                📍 {project.location || "Location not added"}
              </p>

              <p className="mt-3 text-sm text-slate-600">
                {project.description || "No description available"}
              </p>

              <div className="mt-5 flex items-center justify-between border-t pt-4">
                <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700">
                  <Image size={15} className="mr-1 inline" />
                  {projectPhotoCounts[project.id] || 0} Photos
                </span>
                <span className="text-xs text-slate-400">
                  View Details →
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMyProjects(false);
                    setEditingProject(project);
                    setEditProjectName(project.name || "");
                    setEditProjectLocation(project.location || "");
                    setEditProjectDescription(project.description || "");
                    setEditProjectMessage("");
                  }}
                  className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50"
                >
                  <Pencil size={15} className="mr-1 inline" />
                  Edit
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteProject(project);
                  }}
                  className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={15} className="mr-1 inline" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  </div>
)}


{showAllPhotos && previewPhoto && (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
    onClick={() => setPreviewPhoto(null)}
  >
    <div
      className="relative w-full max-w-5xl"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        onClick={() => setPreviewPhoto(null)}
        className="absolute -right-2 -top-12 rounded-full bg-white p-2 text-slate-800"
      >
        ✕
      </button>

      <img
        src={previewPhoto.signedUrl}
        alt={previewPhoto.file_name}
        className="mx-auto max-h-[75vh] max-w-full rounded-lg object-contain"
      />

      <div className="mt-4 text-center text-white">
        <h3 className="text-xl font-semibold">
          {previewPhoto.file_name}
        </h3>
        <p className="mt-2 text-sm text-slate-300">
          Project: {previewPhoto.projectName}
        </p>
        <p className="mt-1 text-sm text-slate-300">
          Category: {previewPhoto.category}
        </p>
        <p className="mt-1 text-sm text-slate-300">
          {previewPhoto.description}
        </p>
      </div>
    </div>
  </div>
)}


      {/* Sidebar */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-slate-200 bg-white p-6 shadow-sm md:block">
        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100">
  {companyLogoUrl ? (
    <img
      src={companyLogoUrl}
      alt="Company Logo"
      className="h-full w-full rounded-full object-cover"
    />
  ) : (
    <HardHat size={25} className="text-blue-600" />
  )}
</div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
  SiteVault
</h1>

<p className="mt-1 text-xs font-semibold text-blue-600">
  {companyName || "Your Company"}
</p>

<p className="text-xs text-slate-400">
  Construction Workspace
</p>
          </div>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase text-slate-400">
          Workspace
        </p>

        <nav className="space-y-2">
          <button
  onClick={() => {
    setShowAllPhotos(false);
    setShowMyProjects(false);
    setSelectedProject(null);
    setPhotos([]);
    setPreviewPhoto(null);
    setShowProfileSettings(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }}
  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 transition ${
  showMyProjects || selectedProject
    ? "bg-blue-50 font-semibold text-blue-600"
    : "text-slate-600 hover:bg-blue-50 hover:text-blue-600"
}`}>
  <LayoutDashboard size={19} />
  Dashboard
</button>

          
<button
  onClick={() => {
    setShowMyProjects(true);
    setShowAllPhotos(false);
    setSelectedProject(null);
    setPhotos([]);
  }}
  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 transition ${
    showMyProjects
      ? "bg-blue-50 font-semibold text-blue-600"
      : "text-slate-600 hover:bg-blue-50 hover:text-blue-600"
  }`}
>
  <FolderKanban size={19} />
  My Projects
</button>


          <button
  onClick={() => {
  setShowMyProjects(false);
  setShowAllPhotos(true);
  loadAllPhotos();
}}
  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 transition ${
    showAllPhotos
      ? "bg-blue-50 font-semibold text-blue-600"
      : "text-slate-600 hover:bg-blue-50 hover:text-blue-600"
  }`}
>
  <Camera size={19} />
  All Photos
</button>
        </nav>

        <div className="mt-10 border-t pt-6">
  <button
    onClick={() => {
      setShowProfileSettings(true);
      setProfileMessage("");
    }}
    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 transition ${
  showAllPhotos
    ? "bg-blue-50 font-semibold text-blue-600"
    : "text-slate-600 hover:bg-blue-50 hover:text-blue-600"
}`}>
    <Settings size={19} />
    Settings
  </button>
</div>

        <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-4 shadow-sm">
          <Cloud className="mb-2 text-blue-600" size={25} />
          <p className="font-semibold">Cloud Storage</p>
          <p className="mt-1 text-xs text-slate-500">
            Your construction photos, safely organized.
          </p>
        </div>
      </aside>


{/* Mobile Bottom Navigation */}
<nav className="mobile-bottom-nav fixed bottom-0 left-0 right-0 z-[90] grid grid-cols-4 border-t border-indigo-100 bg-white/95 px-2 py-2 shadow-[0_-8px_25px_rgba(30,41,100,0.12)] backdrop-blur-lg md:hidden">

  <button
    onClick={() => {
      setShowAllPhotos(false);
      setShowMyProjects(false);
      setSelectedProject(null);
      setPhotos([]);
      setPreviewPhoto(null);
      setShowProfileSettings(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }}
    className={`flex flex-col items-center gap-1 rounded-xl py-2 text-xs ${
      !showMyProjects && !showAllPhotos && !selectedProject
        ? "font-bold text-blue-600"
        : "text-slate-500"
    }`}
  >
    <LayoutDashboard size={21} />
    Dashboard
  </button>

  <button
    onClick={() => {
      setShowMyProjects(true);
      setShowAllPhotos(false);
      setSelectedProject(null);
      setPhotos([]);
    }}
    className={`flex flex-col items-center gap-1 rounded-xl py-2 text-xs ${
      showMyProjects
        ? "font-bold text-blue-600"
        : "text-slate-500"
    }`}
  >
    <FolderKanban size={21} />
    Projects
  </button>

  <button
    onClick={() => {
      setShowMyProjects(false);
      setShowAllPhotos(true);
      loadAllPhotos();
    }}
    className={`flex flex-col items-center gap-1 rounded-xl py-2 text-xs ${
      showAllPhotos
        ? "font-bold text-blue-600"
        : "text-slate-500"
    }`}
  >
    <Camera size={21} />
    Photos
  </button>

  <button
    onClick={() => {
      setShowProfileSettings(true);
      setProfileMessage("");
    }}
    className="flex flex-col items-center gap-1 rounded-xl py-2 text-xs text-slate-500"
  >
    <Settings size={21} />
    Settings
  </button>

</nav>


      {/* Main Content */}
      <main className="p-5 md:ml-64 md:p-10">

        {/* Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <p className="text-sm text-slate-500">Workspace / Overview</p>
            <div className="mt-3">
  <p className="mb-1 text-sm font-medium uppercase tracking-widest text-blue-600">
    Welcome to your workspace
  </p>

  <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
    Hello, <span className="text-blue-600">{adminName || "Admin"}</span>
    <span className="ml-2">👋</span>
  </h2>

  <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2">
    <icon name="building-2" size="16"/>
    <span className="text-sm font-semibold text-blue-700">
      {companyName || "Your Company"}
    </span>
  </div>
</div>

<p className="mt-1 text-sm text-slate-500">
  Manage your construction projects and site photos.
</p>
          </div>

          <div className="flex items-center gap-3">
            <div
  className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-blue-100 font-bold uppercase text-blue-700"
  title={companyName || "SiteVault"}
>
  {companyLogoUrl ? (
    <img
      src={companyLogoUrl}
      alt="Company Logo"
      className="h-full w-full rounded-full object-cover"
    />
  ) : (
    companyName
      ? companyName.trim().split(/\s+/).length > 1
        ? companyName.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("")
        : companyName.trim().slice(0, 2)
      : "SV"
  )}
</div>
          </div>
        </header>

        {showProfileSettings && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Profile Settings
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage your account details
          </p>
        </div>

        <button
          onClick={() => setShowProfileSettings(false)}
          className="rounded-lg px-3 py-2 text-xl text-slate-500 hover:bg-slate-100"
        >
          ×
        </button>
      </div>

      <form onSubmit={saveProfile} className="space-y-4">

        <div>
          <label className="mb-2 block text-sm font-medium">
            Admin Name
          </label>
          <input
            type="text"
            value={adminName}
            onChange={(e) => setAdminName(e.target.value)}
            placeholder="Enter admin name"
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Company Name
          </label>
          <input
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Enter company name"
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
            required
          />
        </div>

        <div className="border-t border-slate-200 pt-5">
  <label className="mb-3 block text-sm font-semibold text-slate-700">
    Company Logo
  </label>

  {companyLogoUrl && (
    <img
      src={companyLogoUrl}
      alt="Company Logo"
      className="mb-3 h-20 w-20 rounded-xl border border-slate-200 object-contain p-2"
    />
  )}

  <input
    type="file"
    accept="image/*"
    onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
    className="w-full text-sm text-slate-600"
  />

  {logoFile && (
    <p className="mt-2 text-xs text-slate-500">
      Selected: {logoFile.name}
    </p>
  )}

  <div className="mt-3 flex flex-wrap gap-3">
  <button
    type="button"
    onClick={uploadCompanyLogo}
    disabled={!logoFile}
    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
  >
    {companyLogoUrl ? "Change Logo" : "Upload Logo"}
  </button>

  {companyLogoUrl && (
    <button
      type="button"
      onClick={removeCompanyLogo}
      className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
    >
      Remove Logo
    </button>
  )}
</div>
</div>

        {profileMessage && (
          <p className="text-sm text-blue-600">
            {profileMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={savingProfile}
          className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {savingProfile ? "Saving..." : "Save Profile"}
        </button>

      </form>

      <div className="mt-6 border-t border-slate-200 pt-5">
        <button
          onClick={async () => {
            await supabase.auth.signOut();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-3 font-semibold text-red-600 hover:bg-red-50"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>

    </div>
  </div>
)}

        {/* Search */}
        <div className="mb-8 flex max-w-xl items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm transition-all duration-300 focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-100 hover:shadow-md">
          <Search size={20} className="text-slate-400" />
          <input
  type="text"
  value={searchQuery}
  onChange={(e) => setSearchQuery(e.target.value)}
  placeholder="Search projects and photos..."
  className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
/>
        </div>

        {/* Statistics */}
        <div className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          <div className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <FolderKanban size={23} />
              </div>
              <ArrowUpRight className="text-slate-400" />
            </div>
            <p className="text-sm text-slate-500">Total Projects</p>
            <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{projects.length}</h3>
          </div>

          <div className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                <Image size={23} />
              </div>
              <ArrowUpRight className="text-slate-400" />
            </div>
            <p className="text-sm text-slate-500">Total Photos</p>
            <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{totalPhotos}</h3>
          </div>

          <div className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <Cloud size={23} />
              </div>
              <ArrowUpRight className="text-slate-400" />
            </div>
            <p className="text-sm text-slate-500">Storage Used</p>
            <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
  {storageUsed < 1024 * 1024
    ? `${(storageUsed / 1024).toFixed(2)} KB`
    : storageUsed < 1024 * 1024 * 1024
    ? `${(storageUsed / (1024 * 1024)).toFixed(2)} MB`
    : `${(storageUsed / (1024 * 1024 * 1024)).toFixed(2)} GB`}
</h3>
          </div>

        </div>

        {/* Projects Section */}
        <section id="projects-section">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold">Recent Projects</h3>
              <p className="mt-1 text-sm text-slate-500">
                Your construction projects will appear here.
              </p>
            </div>

            
<button
  onClick={() => {
    setShowProjectForm(!showProjectForm);
    setProjectMessage("");
  }}
  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
>
  <Plus size={18} />
  New Project
</button>

          </div>
{editingProject && (
  <div className="mb-6 rounded-xl border border-blue-200 bg-white p-6 shadow-sm">
    <h2 className="mb-4 text-lg font-semibold text-slate-800">
      Edit Project
    </h2>

    <form onSubmit={updateProject} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Project Name
        </label>
        <input
          type="text"
          value={editProjectName}
          onChange={(e) => setEditProjectName(e.target.value)}
          placeholder="Enter project name"
          className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          required
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Location
        </label>
        <input
          type="text"
          value={editProjectLocation}
          onChange={(e) => setEditProjectLocation(e.target.value)}
          placeholder="Enter project location"
          className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Description
        </label>
        <textarea
          value={editProjectDescription}
          onChange={(e) => setEditProjectDescription(e.target.value)}
          placeholder="Enter project description"
          rows="3"
          className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
        />
      </div>

      {editProjectMessage && (
        <p className="text-sm text-red-600">
          {editProjectMessage}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={updatingProject}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {updatingProject ? "Updating..." : "Update Project"}
        </button>

        <button
          type="button"
          onClick={() => {
            setEditingProject(null);
            setEditProjectName("");
            setEditProjectLocation("");
            setEditProjectDescription("");
            setEditProjectMessage("");
          }}
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  </div>
)}
{showProjectForm && (
  <form
    onSubmit={createProject}
    className="mb-6 rounded-2xl border bg-white p-6 shadow-sm"
  >
    <h3 className="mb-5 text-xl font-bold">Create New Project</h3>

    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <label className="mb-2 block text-sm font-medium">
          Project Name *
        </label>
        <input
          required
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          placeholder="e.g. Residential Building"
          className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">
          Project Location
        </label>
        <input
          value={projectLocation}
          onChange={(e) => setProjectLocation(e.target.value)}
          placeholder="e.g. Roorkee, Uttarakhand"
          className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
        />
      </div>
    </div>

    <div className="mt-4">
      <label className="mb-2 block text-sm font-medium">
        Description
      </label>
      <textarea
        value={projectDescription}
        onChange={(e) => setProjectDescription(e.target.value)}
        placeholder="Enter project details..."
        rows={3}
        className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
      />
    </div>

    {projectMessage && (
      <p className="mt-3 text-sm text-red-600">{projectMessage}</p>
    )}

    <div className="mt-5 flex gap-3">
      <button
        type="submit"
        disabled={savingProject}
        className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
      >
        {savingProject ? "Saving..." : "Save Project"}
      </button>

      <button
        type="button"
        onClick={() => setShowProjectForm(false)}
        className="rounded-lg border px-5 py-3 font-medium"
      >
        Cancel
      </button>
    </div>
  </form>
)}


          
{/* Projects List */}
{filteredProjects.length > 0 ? (
  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
    {filteredProjects.map((project) => (
      <div
             onClick={() => {
  setSelectedProject(project);
  setPhotoMessage("");
  loadPhotosForProject(project.id);
  
}}
        key={project.id}
        className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <FolderKanban size={25} />
          </div>

          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
            Active
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-800">
          {project.name}
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          📍 {project.location || "Location not added"}
        </p>

        <p className="mt-3 text-sm text-slate-600">
          {project.description || "No description available"}
        </p>
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
  <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700">
    <Image size={17} />
    {projectPhotoCounts[project.id] || 0} Photos
  </div>

  <span className="text-xs font-medium text-slate-400">
    View Details →
  </span>
</div>

<div className="mt-4 grid grid-cols-2 gap-3">
  <button
    onClick={(e) => {
      e.stopPropagation();
      setEditingProject(project);
      setEditProjectName(project.name || "");
      setEditProjectLocation(project.location || "");
      setEditProjectDescription(project.description || "");
      setEditProjectMessage("");
    }}
    className="flex items-center justify-center gap-2 rounded-xl border border-blue-200 px-3 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
  >
    <Pencil size={16} />
    Edit
  </button>

  <button
    onClick={(e) => {
      e.stopPropagation();
      deleteProject(project);
    }}
    className="flex items-center justify-center gap-2 rounded-xl border border-red-200 px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
  >
    <Trash2 size={16} />
    Delete
  </button>
</div>

        <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-400">
          Created: {new Date(project.created_at).toLocaleDateString("en-IN")}
        </div>
      </div>
    ))}
  </div>
) : (
  <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white px-5 py-16 text-center">
    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
      <FolderKanban size={32} />
    </div>

    <h4 className="text-lg font-bold">
  {searchQuery.trim() ? "No matching results found" : "No projects yet"}
</h4>

    <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
      Start by creating your first construction project.
      You will be able to upload and organize all your site photos here.
    </p>
  </div>
)}


{showEmailModal && (
  <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">

      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Send Project Photos
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Share project photos through email
          </p>
        </div>

        <button
          onClick={() => setShowEmailModal(false)}
          className="rounded-lg px-3 py-2 text-xl text-slate-500 hover:bg-slate-100"
        >
          ×
        </button>
      </div>

      <form
  onSubmit={(e) => {
    e.preventDefault();
    sendProjectPhotosEmail();
  }}
  className="space-y-4"
>
        <div>
          <label className="mb-2 block text-sm font-medium">
            Recipient Email
          </label>
          <input
            type="email"
            required
            value={emailRecipient}
            onChange={(e) => setEmailRecipient(e.target.value)}
            placeholder="client@example.com"
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Subject
          </label>
          <input
            type="text"
            required
            value={emailSubject}
            onChange={(e) => setEmailSubject(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Message (Optional)
          </label>
          <textarea
            rows={3}
            value={emailMessage}
            onChange={(e) => setEmailMessage(e.target.value)}
            placeholder="Write your message..."
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Photo Selection
          </label>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setEmailMode("all");
                setSelectedEmailPhotoIds([]);
              }}
              className={`rounded-lg border p-3 text-sm font-semibold ${
                emailMode === "all"
                  ? "border-blue-500 bg-blue-50 text-blue-600"
                  : "border-slate-200 text-slate-600"
              }`}
              
            >

{emailMode === "select" && (
  <div className="max-h-64 space-y-2 overflow-y-auto rounded-xl border border-slate-200 p-3">
    {photos.length === 0 ? (
      <p className="py-4 text-center text-sm text-slate-500">
        No photos available in this project.
      </p>
    ) : (
      photos.map((photo) => (
        <label
          key={photo.id}
          className="flex cursor-pointer items-center gap-3 rounded-lg p-2 transition hover:bg-slate-50"
        >
          <input
            type="checkbox"
            checked={selectedEmailPhotoIds.includes(photo.id)}
            onChange={(e) => {
              if (e.target.checked) {
                setSelectedEmailPhotoIds((prev) => [
                  ...prev,
                  photo.id,
                ]);
              } else {
                setSelectedEmailPhotoIds((prev) =>
                  prev.filter((id) => id !== photo.id)
                );
              }
            }}
            className="h-4 w-4 accent-blue-600"
          />

          <img
            src={photo.signedUrl}
            alt={photo.file_name}
            className="h-12 w-12 rounded-lg object-cover"
          />

          <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-700">
            {photo.file_name}
          </span>
        </label>
      ))
    )}
  </div>
)}

              All Photos
            </button>

            <button
              type="button"
              onClick={() => {
  setEmailMode("select");
  setSelectedEmailPhotoIds([]);
}}
              className={`rounded-lg border p-3 text-sm font-semibold ${
                emailMode === "select"
                  ? "border-blue-500 bg-blue-50 text-blue-600"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              Select Photos
            </button>


{emailMode === "select" && (
  <div className="max-h-64 space-y-2 overflow-y-auto rounded-xl border border-slate-200 p-3">
    {photos.length === 0 ? (
      <p className="py-4 text-center text-sm text-slate-500">
        No photos available in this project.
      </p>
    ) : (
      photos.map((photo) => (
        <label
          key={photo.id}
          className="flex cursor-pointer items-center gap-3 rounded-lg p-2 hover:bg-slate-50"
        >
          <input
            type="checkbox"
            checked={selectedEmailPhotoIds.includes(photo.id)}
            onChange={(e) => {
              if (e.target.checked) {
                setSelectedEmailPhotoIds((prev) => [...prev, photo.id]);
              } else {
                setSelectedEmailPhotoIds((prev) =>
                  prev.filter((id) => id !== photo.id)
                );
              }
            }}
            className="h-4 w-4 accent-blue-600"
          />

          <img
            src={photo.signedUrl}
            alt={photo.file_name}
            className="h-12 w-12 rounded-lg object-cover"
          />

          <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-700">
            {photo.file_name}
          </span>
        </label>
      ))
    )}
  </div>
)}

          </div>

          <p className="mt-2 text-xs text-slate-500">
            {emailMode === "all"
              ? "All photos in this project will be attached."
              : "You can select photos from the project gallery."}
          </p>
        </div>

        <div className="flex gap-3 pt-2">


{emailStatus && (
  <div
    className={`rounded-xl p-3 text-sm font-medium ${
      emailStatus.includes("successfully")
        ? "bg-green-50 text-green-700"
        : "bg-red-50 text-red-700"
    }`}
  >
    {emailStatus}
  </div>
)}

          <button
            type="button"
            onClick={() => setShowEmailModal(false)}
            className="flex-1 rounded-lg border border-slate-300 px-4 py-3 font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={sendingEmail}
            className="flex-1 rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white opacity-50"
          >
            {sendingEmail ? "Sending..." : "Send Email"}
          </button>
        </div>
      </form>
    </div>
  </div>
)}


        </section>

      </main>
    </div>
  );
}

export default App;
