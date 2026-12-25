import VendorWorkLink from "@models/profile/vendor/VendorWorkLink.model";
import { Transaction } from "sequelize";

class VendorWorkLinkRepository {
  bulkCreate = async (
    data: { vendor_profile_id: number; url: string }[],
    tx?: Transaction,
  ): Promise<VendorWorkLink[]> => {
    return VendorWorkLink.bulkCreate(data, tx ? { transaction: tx } : undefined);
  };

  findByVendorProfileId = async (vendorProfileId: number): Promise<VendorWorkLink[]> => {
    return VendorWorkLink.findAll({ where: { vendor_profile_id: vendorProfileId } });
  };

  findByIdsAndVendorProfileId = async (
    ids: number[],
    vendorProfileId: number,
  ): Promise<VendorWorkLink[]> => {
    if (!ids.length) return [];
    return VendorWorkLink.findAll({ where: { id: ids, vendor_profile_id: vendorProfileId } });
  };

  deleteByIds = async (ids: number[], vendorProfileId: number, tx?: Transaction): Promise<number> => {
    if (!ids.length) return 0;
    return VendorWorkLink.destroy({
      where: { id: ids, vendor_profile_id: vendorProfileId },
      transaction: tx,
    });
  };
}

export default new VendorWorkLinkRepository();
