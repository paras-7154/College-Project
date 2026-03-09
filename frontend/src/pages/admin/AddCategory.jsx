import { useContext, useState, useEffect } from "react";
import { AppContext } from "../../context/AppContext";
import { Upload } from "lucide-react";
import { toast } from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
const AddCategory = () => {
  const { axios, loading, setLoading, categories } = useContext(AppContext);
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  
  const [formData, setFormData] = useState({ name: "", image: null });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [existingImage, setExistingImage] = useState(null);

  useEffect(() => {
    if (isEditMode && categories.length > 0) {
      const category = categories.find(cat => cat._id === id);
      if (category) {
        setFormData({ name: category.name, image: null });
        setExistingImage(category.image);
        setPreview(category.image);
      }
    }
  }, [id, categories, isEditMode]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
    setFormData({ ...formData, image: selectedFile });
    if (selectedFile) {
      setPreview(URL.createObjectURL(selectedFile));  
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      let response;
      if (isEditMode) {
        // Update existing category
        const updateData = new FormData();
        updateData.append("name", formData.name);
        if (formData.image) {
          updateData.append("image", formData.image);
        }
        
        response = await axios.put(`/api/category/update/${id}`, updateData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        
        if (response.data.success) {
          toast.success(response.data.message);
          navigate("/admin/categories");
        } else {
          toast.error(response.data.message);
        }
      } else {
        // Add new category
        const { data } = await axios.post("/api/category/add", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (data.success) {
          toast.success(data.message);
          navigate("/admin/categories");
        } else {
          toast.error(data.message);
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-12">
      <h1 className="text-3xl font-bold mb-6">
        {isEditMode ? "Edit Category" : "Add Category"}
      </h1>
      <form
        onSubmit={handleSubmit}
        className="max-w-md w-full flex flex-col gap-5"
      >
        {(preview || existingImage) && (
          <img 
            src={preview} 
            alt="preview" 
            className="w-32 h-32 object-cover rounded-md" 
          />
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category Name *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2  focus:border-transparent"
            placeholder="Enter category name"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category Image {!isEditMode && "*"}
          </label>
          <input
            type="file"
            id="fileUpload"
            className="hidden"
            onChange={handleFileChange}
            required={!isEditMode}
          />
          {/* Custom upload area */}
          <label
            htmlFor="fileUpload"
            className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer  focus:outline-none focus:ring-2 transition"
          >
            <Upload className="w-8 h-8 text-gray-500 mb-2" />
            <span className="text-gray-600 text-sm">
              {file ? file.name : "Click to upload an image"}
            </span>
          </label>
        </div>
        <button className="bg-orange-500 text-white px-8 py-3 cursor-pointer">
          {loading ? (isEditMode ? "updating.." : "adding..") : (isEditMode ? "Update Category" : "Add Category")}
        </button>
      </form>
    </div>
  );
};
export default AddCategory;

