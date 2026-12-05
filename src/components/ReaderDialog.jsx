import React from 'react';
import { Button, Dialog, DialogTrigger, Heading, Modal, ModalOverlay } from 'react-aria-components';

export default function ReaderDialog({ label, title, children }) {
  return (
    <DialogTrigger>
      <Button>{label}</Button>
      <ModalOverlay isDismissable className="dialog-overlay">
        <Modal className="dialog-panel">
          <Dialog>
            {({ close }) => (
              <>
                <Heading slot="title">{title}</Heading>
                {children}
                <Button onPress={close}>Close</Button>
              </>
            )}
          </Dialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
}
