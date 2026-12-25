import VendorGallery from "@models/profile/vendor/VendorGallery.modal";
import { Transaction } from "sequelize";

class VendorGalleryRepository {
  bulkCreate = async (
    data: { vendor_profile_id: number; image_url: string }[],
    tx?: Transaction,
  ): Promise<VendorGallery[]> => {
    return VendorGallery.bulkCreate(data, tx ? { transaction: tx } : undefined);
  };

  findByVendorProfileId = async (vendorProfileId: number): Promise<VendorGallery[]> => {
    return VendorGallery.findAll({ where: { vendor_profile_id: vendorProfileId } });
  };

  findByIdsAndVendorProfileId = async (
    ids: number[],
    vendorProfileId: number,
  ): Promise<VendorGallery[]> => {
    if (!ids.length) return [];
    return VendorGallery.findAll({ where: { id: ids, vendor_profile_id: vendorProfileId } });
  };

  deleteByIds = async (ids: number[], vendorProfileId: number, tx?: Transaction): Promise<number> => {
    if (!ids.length) return 0;
    return VendorGallery.destroy({
      where: { id: ids, vendor_profile_id: vendorProfileId },
      transaction: tx,
    });
  };
}

export default new VendorGalleryRepository();
