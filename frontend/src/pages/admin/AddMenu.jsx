import { Upload } from "lucide-react";
import { AppContext } from "../../context/AppContext";
import { useState, useContext, useEffect } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
const AddMenu = () => {
  const { axios, loading, setLoading, categories, fetchCategories, menus } =
    useContext(AppContext);

  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  useEffect(() => {
    fetchCategories();
  }, []);

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    description: "",
    category: "",
    image: null,
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [existingImage, setExistingImage] = useState(null);

  useEffect(() => {
    if (isEditMode && menus.length > 0) {
      const menu = menus.find(item => item._id === id);
      if (menu) {
        setFormData({
          name: menu.name,
          price: menu.price,
          description: menu.description,
          category: menu.category?._id || menu.category,
          image: null,
        });
        setExistingImage(menu.image);
        setPreview(menu.image);
      }
    }
  }, [id, menus, isEditMode]);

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

      if (isEditMode) {
        // Update existing menu item
        const updateData = new FormData();
        updateData.append("name", formData.name);
        updateData.append("description", formData.description);
        updateData.append("price", formData.price);
        updateData.append("category", formData.category);
        if (formData.image) {
          updateData.append("image", formData.image);
        }

        const { data } = await axios.put(`/api/menu/update/${id}`, updateData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        if (data.success) {
          toast.success(data.message);
          navigate("/admin/menus");
        } else {
          toast.error(data.message);
        }
      } else {
        // Add new menu item
        const menuFormData = new FormData();
        menuFormData.append("name", formData.name);
        menuFormData.append("description", formData.description);
        menuFormData.append("price", formData.price);
        menuFormData.append("category", formData.category);
        if (formData.image) {
          menuFormData.append("image", formData.image);
        }

        const { data } = await axios.post("/api/menu/add", menuFormData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (data.success) {
          toast.success(data.message);
          navigate("/admin/menus");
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
        {isEditMode ? "Edit Menu Item" : "Add Menu Item"}
      </h1>
      <form
        onSubmit={handleSubmit}
        className="max-w-2xl w-full flex flex-col gap-5"
      >
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Menu Name *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2  focus:border-transparent"
            placeholder="Enter Menu name"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Menu Price
          </label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2  focus:border-transparent"
            placeholder="Enter Menu Price"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Menu Description
          </label>
          <input
            type="text"
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2  focus:border-transparent"
            placeholder="Enter Menu Description"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Category
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent"
          >
            <option value="">Select a category</option>
            {categories.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Menu Image {!isEditMode && "*"}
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
        {(preview || existingImage) && (
          <img 
            src={preview || existingImage} 
            alt="preview" 
            className="w-32 h-32 object-cover rounded-md" 
          />
        )}

        <button className="bg-orange-500 text-white px-8 py-3 cursor-pointer">
          {loading ? (isEditMode ? "updating.." : "adding..") : (isEditMode ? "Update Menu" : "Add Menu")}
        </button>
      </form>
    </div>
  );
};
export default AddMenu;

