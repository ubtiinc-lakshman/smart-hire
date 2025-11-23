"use client";

import {
  Button,
  Checkbox,
  Label,
  Modal,
  ModalBody,
  ModalHeader,
  TextInput,
} from "flowbite-react";

export function OfferGenerateForm({ openModal, setOpenModal, form }: any) {
  return (
    <>
      <Modal
        show={openModal}
        size="xl"
        popup
        onClose={() => setOpenModal(false)}
      >
        <ModalHeader />
        <ModalBody>
          <div className="space-y-6">
            <h3 className="text-xl font-medium text-gray-900 dark:text-white">
              Generate Offer Letter
            </h3>
            <div>
              <div className="mb-2 block">
                <Label htmlFor="employeeName">Candidate Name</Label>
              </div>
              <TextInput
                id="employeeName"
                name="employeeName"
                placeholder="John Doe"
                required
                value={form.values.employeeName}
                onChange={form.handleChange}
              />
            </div>
            <div>
              <div className="mb-2 block">
                <Label htmlFor="designation">Designation</Label>
              </div>
              <TextInput
                id="designation"
                name="designation"
                placeholder="John Doe"
                required
                value={form.values.designation}
                onChange={form.handleChange}
              />
            </div>
            <div>
              <div className="mb-2 block">
                <Label htmlFor="doj">Date Of Joining</Label>
              </div>
              <TextInput
                id="doj"
                name="doj"
                required
                type="date"
                value={form.values.doj}
                onChange={form.handleChange}
              />
            </div>
            <div>
              <div className="mb-2 block">
                <Label htmlFor="ctc">CTC</Label>
              </div>
              <TextInput
                id="ctc"
                name="ctc"
                required
                value={form.values.ctc}
                onChange={form.handleChange}
              />
            </div>
            <div>
              <div className="mb-2 block">
                <Label htmlFor="address">Address</Label>
              </div>
              <TextInput
                id="address"
                name="address"
                placeholder="John Doe"
                required
                value={form.values.address}
                onChange={form.handleChange}
              />
            </div>

            <div className="w-full"></div>
          </div>
        </ModalBody>
      </Modal>
    </>
  );
}
