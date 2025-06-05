import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Play, X } from "lucide-react";

interface DemoVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DemoVideoModal({ isOpen, onClose }: DemoVideoModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-full p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-2xl font-bold text-gray-900">
            Capital Bankers Platform Demo
          </DialogTitle>
        </DialogHeader>
        
        <div className="p-6">
          <div className="relative aspect-video bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg overflow-hidden">
            {/* Video placeholder with play button */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-white">
                <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 hover:bg-white/30 transition-colors cursor-pointer">
                  <Play className="h-8 w-8 ml-1" fill="currentColor" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Platform Overview</h3>
                <p className="text-white/80 max-w-md">
                  Watch a comprehensive walkthrough of our banking platform features, 
                  security measures, and user interface.
                </p>
              </div>
            </div>
            
            {/* Overlay with demo content */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-6">
              <div className="text-white">
                <h4 className="font-semibold mb-1">What you'll see:</h4>
                <ul className="text-sm text-white/90 space-y-1">
                  <li>• Account dashboard and transaction management</li>
                  <li>• Wire transfers and cryptocurrency features</li>
                  <li>• Mobile app interface and security</li>
                  <li>• Admin controls and system management</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 mb-1">5 min</div>
              <div className="text-sm text-gray-600">Demo Duration</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600 mb-1">HD</div>
              <div className="text-sm text-gray-600">Video Quality</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600 mb-1">Live</div>
              <div className="text-sm text-gray-600">Real Features</div>
            </div>
          </div>
          
          <div className="mt-6 flex justify-center space-x-4">
            <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600">
              <Play className="h-4 w-4 mr-2" />
              Start Demo
            </Button>
            <Button size="lg" variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}